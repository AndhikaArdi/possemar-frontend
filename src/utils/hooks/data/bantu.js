import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { apakahGalatApi } from '@apis/galat';

// Objek tunggal → isi `data`
export const ambilData = (isi) => isi.data;

// Daftar satu respons → {daftar, meta}
export const ambilDaftar = (isi) => ({ daftar: isi.data, meta: isi.meta ?? null });

// Daftar berkursor (useInfiniteQuery) → {daftar: semua item yang sudah dimuat, meta halaman
// pertama (jumlah_total, ringkasan, …)}. "Muat lagi" memakai hasNextPage + fetchNextPage.
export const ratakanHalaman = (hasil) => ({
  daftar: hasil.pages.flatMap((halaman) => halaman.data),
  meta: hasil.pages[0]?.meta ?? null,
});

export const opsiHalaman = (queryKey, ambil, params) => ({
  queryKey,
  queryFn: ({ pageParam, signal }) =>
    ambil({ ...params, sebelum: pageParam ?? undefined }, { signal }),
  initialPageParam: null,
  getNextPageParam: (halaman) => halaman.meta?.berikutnya ?? null,
  select: ratakanHalaman,
});

// Kunci yang disegarkan setelah mutation berhasil: larik kunci, atau fungsi (variabel, hasil)
const daftarSegarkan = (segarkan, variabel, hasil) =>
  typeof segarkan === 'function' ? segarkan(variabel, hasil) : segarkan;

const segarkanSemua = (queryClient, daftar) =>
  Promise.all(daftar.map((queryKey) => queryClient.invalidateQueries({ queryKey })));

// Mutation biasa. onSuccess menunggu penyegaran selesai, jadi tombol tetap "memuat" sampai
// data baru tampil.
// opsi: opsi useMutation lain, mis. {meta: {galatDiTempat: true}} bila galat ditampilkan di form
export const useMutasi = (mutationFn, segarkan = [], opsi = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    ...opsi,
    mutationFn,
    onSuccess: (hasil, variabel) =>
      segarkanSemua(queryClient, daftarSegarkan(segarkan, variabel, hasil)),
  });
};

// Hasil tidak pasti: permintaan mungkin sudah diproses server walau jawabannya tidak sampai
const HASIL_TIDAK_PASTI = new Set(['WAKTU_HABIS', 'JARINGAN_GAGAL', 'RESPON_TIDAK_DIKENAL']);

// opsi: diteruskan ke useMutation (mis. {meta: {galatDiTempat: true}})
export const useMutasiIdempoten = (kirim, segarkan = [], opsi = {}) => {
  const queryClient = useQueryClient();
  const kunci = useRef(null);
  return useMutation({
    ...opsi,
    mutationFn: (variabel) => {
      kunci.current ??= crypto.randomUUID();
      return kirim(variabel, kunci.current);
    },
    onSuccess: (hasil, variabel) => {
      kunci.current = null;
      return segarkanSemua(queryClient, daftarSegarkan(segarkan, variabel, hasil));
    },
    onError: (galat) => {
      if (!(apakahGalatApi(galat) && HASIL_TIDAK_PASTI.has(galat.kode))) kunci.current = null;
    },
  });
};

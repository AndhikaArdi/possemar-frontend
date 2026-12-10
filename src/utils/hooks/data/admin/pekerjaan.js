import { useEffect, useRef } from 'react';
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@apis/admin/pekerjaan';
import { kunciQuery } from '@apis/kunciQuery';
import { ambilData, ambilDaftar, opsiHalaman, useMutasi, useMutasiIdempoten } from '../bantu';

const k = kunciQuery.admin;
const ada = (nilai) => nilai !== undefined && nilai !== null;

export const JEDA_RINCIAN_PEKERJAAN_MS = 5_000;
const SELESAI = new Set(['selesai', 'gagal', 'dibatalkan', 'dilewati']);
const berjalan = (q) => {
  const status = q.state.data?.data?.status;
  return status !== undefined && !SELESAI.has(status);
};

const SEGARKAN_PEKERJAAN = [k.pekerjaan.semua, k.statusRingkasan(), k.antreanAnalisis()];

// variabel: {batas_biaya_usd?, tetap_jalankan?}. Bertanda IK. Galat ditampilkan di dialog.
export const usePerbaruiData = () =>
  useMutasiIdempoten((badan, kunci) => api.perbaruiData(badan, kunci), SEGARKAN_PEKERJAAN, {
    meta: { galatDiTempat: true },
  });

// Kartu "Sebelum mulai" Perbarui Data (A-71)
export const usePersiapanPerbarui = (opsi) =>
  useQuery({
    queryKey: k.pekerjaan.persiapan(),
    queryFn: ({ signal }) => api.persiapanPerbarui({ signal }),
    select: ambilData,
    staleTime: 0,
    ...opsi,
  });

// variabel: {pekerjaanId, kantorId}
export const useSetujuiTempat = () =>
  useMutasi(
    ({ pekerjaanId, kantorId }) => api.setujuiTempat(pekerjaanId, kantorId),
    [...SEGARKAN_PEKERJAAN, ['admin', 'data-kantor-pos']],
  );

// variabel: {mode?}. Bertanda IK. Galat ditampilkan di dialog.
export const useJalankanAnalisis = () =>
  useMutasiIdempoten((badan, kunci) => api.jalankanAnalisis(badan, kunci), SEGARKAN_PEKERJAAN, {
    meta: { galatDiTempat: true },
  });

export const useRiwayatPekerjaan = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.pekerjaan.daftar(params), api.daftar, params), ...opsi });

export const useDetailPekerjaan = (id, opsi) =>
  useQuery({
    queryKey: k.pekerjaan.detail(id),
    queryFn: ({ signal }) => api.detail(id, { signal }),
    select: ambilData,
    enabled: ada(id),
    staleTime: 0,
    refetchInterval: (q) => (berjalan(q) ? JEDA_RINCIAN_PEKERJAAN_MS : false),
    ...opsi,
  });

// variabel: {id, paksa?}
export const useBatalkanPekerjaan = () =>
  useMutasi(({ id, ...badan }) => api.batalkan(id, badan), SEGARKAN_PEKERJAAN);

// Tabel per Place ID → {daftar, meta: {waktu_server}}. Polling ringan dengan `sejak` diatur
export const useTempatPekerjaan = (id, params, opsi) =>
  useQuery({
    queryKey: k.pekerjaan.tempat(id, params),
    queryFn: ({ signal }) => api.tempat(id, params, { signal }),
    select: ambilDaftar,
    enabled: ada(id),
    staleTime: 0,
    ...opsi,
  });

// Saat pekerjaan baru saja berakhir: satu kali muat lagi agar angka akhir ikut masuk
export const useMuatSaatBerakhir = (refetch, berjalan) => {
  const tadiBerjalan = useRef(berjalan);
  useEffect(() => {
    if (tadiBerjalan.current && !berjalan) refetch();
    tadiBerjalan.current = berjalan;
  }, [berjalan, refetch]);
};

// Tabel langsung per Place ID: muat penuh sekali, lalu tiap 5 detik hanya baris yang berubah
// sejak `waktu_server` terakhir (A-79 `sejak`), digabung menurut kantor. → {baris, waktu_server}
export const useTempatLangsung = (id, { berjalan = false } = {}) => {
  const queryClient = useQueryClient();
  const kunci = k.pekerjaan.tempat(id, { langsung: true });
  const q = useQuery({
    queryKey: kunci,
    queryFn: async ({ signal }) => {
      const lama = queryClient.getQueryData(kunci);
      const params = lama ? { sejak: lama.waktu_server } : undefined;
      const hasil = await api.tempat(id, params, { signal });
      const peta = new Map((lama?.baris ?? []).map((b) => [b.kantor.id, b]));
      hasil.data.forEach((b) => peta.set(b.kantor.id, b));
      return { baris: [...peta.values()], waktu_server: hasil.meta.waktu_server };
    },
    enabled: ada(id),
    staleTime: 0,
    refetchInterval: berjalan ? JEDA_RINCIAN_PEKERJAAN_MS : false,
  });
  useMuatSaatBerakhir(q.refetch, berjalan);
  return q;
};

const rincian = (queryKey, ambil, id) => ({
  queryKey,
  queryFn: ({ signal }) => ambil(id, { signal }),
  select: ambilData,
  enabled: ada(id),
  staleTime: 0,
});

export const useBatchPekerjaan = (id, opsi) =>
  useQuery({ ...rincian(k.pekerjaan.batch(id), api.batch, id), ...opsi });

export const useTerbaruPekerjaan = (id, opsi) =>
  useQuery({ ...rincian(k.pekerjaan.terbaru(id), api.terbaru, id), ...opsi });

// Tabel batch dan 20 review terbaru Update Analisis: tiap 5 detik selama pekerjaan berjalan,
// lalu sekali lagi saat berakhir
const opsiLangsung = (berjalan) => ({
  refetchInterval: berjalan ? JEDA_RINCIAN_PEKERJAAN_MS : false,
});

export const useBatchLangsung = (id, { berjalan = false } = {}) => {
  const q = useBatchPekerjaan(id, opsiLangsung(berjalan));
  useMuatSaatBerakhir(q.refetch, berjalan);
  return q;
};

export const useTerbaruLangsung = (id, { berjalan = false } = {}) => {
  const q = useTerbaruPekerjaan(id, opsiLangsung(berjalan));
  useMuatSaatBerakhir(q.refetch, berjalan);
  return q;
};

export const usePerubahanPekerjaan = (id, params, opsi) =>
  useInfiniteQuery({
    ...opsiHalaman(k.pekerjaan.perubahan(id, params), (p, o) => api.perubahan(id, p, o), params),
    enabled: ada(id),
    ...opsi,
  });

// Admin dan Superuser saja (Pemantau mendapat 403)
export const useLogPekerjaan = (id, opsi) =>
  useQuery({ ...rincian(k.pekerjaan.log(id), api.log, id), ...opsi });

export const useAntreanAnalisis = (opsi) =>
  useQuery({
    queryKey: k.antreanAnalisis(),
    queryFn: ({ signal }) => api.antreanAnalisis({ signal }),
    select: ambilData,
    ...opsi,
  });

export const usePerkembanganData = (params, opsi) =>
  useQuery({
    queryKey: k.perkembanganData(params),
    queryFn: ({ signal }) => api.perkembanganData(params, { signal }),
    select: ambilData,
    ...opsi,
  });

// Menghitung ulang statistik semua kantor pos: semua angka admin dan publik berubah
export const useHitungUlangStatistik = () =>
  useMutasi(() => api.hitungUlangStatistik(), [k.semua, kunciQuery.publik.semua]);

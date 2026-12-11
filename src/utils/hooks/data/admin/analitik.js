import { useEffect, useRef } from 'react';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as api from '@apis/admin/analitik';
import { kunciQuery } from '@apis/kunciQuery';
import { ambilData, ambilDaftar, opsiHalaman } from '../bantu';

const k = kunciQuery.admin;

const query = (queryKey, ambil, select = ambilData) => ({
  queryKey,
  queryFn: ({ signal }) => ambil({ signal }),
  select,
});

const ada = (nilai) => nilai !== undefined && nilai !== null;

export const JEDA_STATUS_SAAT_PEKERJAAN_MS = 5_000;

export const useRingkasan = (filter, opsi) =>
  useQuery({ ...query(k.ringkasan(filter), (o) => api.ringkasan(filter, o)), ...opsi });

export const useStatusRingkasan = (opsi) =>
  useQuery({
    ...query(k.statusRingkasan(), api.statusRingkasan),
    staleTime: 0,
    refetchInterval: (q) =>
      q.state.data?.data?.pekerjaan_aktif ? JEDA_STATUS_SAAT_PEKERJAAN_MS : false,
    ...opsi,
  });

// Setelah pekerjaan yang mengubah angka berakhir, angka Ringkasan dimuat ulang
// (fitur_admin_ringkasan.md 3). `pekerjaanAktif` = A-21 `pekerjaan_aktif` (dipoll 5 detik).
const MENGUBAH_ANGKA = ['perbarui_data', 'analisis', 'persetujuan_tempat'];
export const useSegarkanSetelahPekerjaan = (pekerjaanAktif) => {
  const queryClient = useQueryClient();
  const tadi = useRef(null);
  const id = pekerjaanAktif?.id ?? null;
  const jenis = pekerjaanAktif?.jenis ?? null;
  useEffect(() => {
    const sebelumnya = tadi.current;
    tadi.current = id ? { id, jenis } : null;
    if (sebelumnya && sebelumnya.id !== id && MENGUBAH_ANGKA.includes(sebelumnya.jenis)) {
      queryClient.invalidateQueries({ queryKey: ['admin', 'ringkasan'] });
    }
  }, [id, jenis, queryClient]);
};

export const useWilayahAdmin = (filter, opsi) =>
  useQuery({ ...query(k.wilayah(filter), (o) => api.wilayah(filter, o)), ...opsi });

// params: filter + {aspek}
export const useDetailWilayahAdmin = (id, params, opsi) =>
  useQuery({
    ...query(k.detailWilayah(id, params), (o) => api.detailWilayah(id, params, o)),
    enabled: ada(id),
    ...opsi,
  });

export const useAspekAdmin = (aspek, filter, opsi) =>
  useQuery({
    ...query(k.aspek(aspek, filter), (o) => api.aspek(aspek, filter, o)),
    enabled: Boolean(aspek),
    ...opsi,
  });

// Semua baris dalam satu respons → {daftar, meta}
export const useKantorAdmin = (params, opsi) =>
  useQuery({ ...query(k.kantor(params), (o) => api.kantor(params, o), ambilDaftar), ...opsi });

export const useAnalisisKantor = (id, filter, opsi) =>
  useQuery({
    ...query(k.analisisKantor(id, filter), (o) => api.analisisKantor(id, filter, o)),
    enabled: ada(id),
    ...opsi,
  });

export const useRiwayatKantor = (id, params, opsi) =>
  useInfiniteQuery({
    ...opsiHalaman(k.riwayatKantor(id, params), (p, o) => api.riwayatKantor(id, p, o), params),
    enabled: ada(id),
    ...opsi,
  });

// Data halaman cetak PDF; biasanya {enabled: dialogTerbuka}
export const useEksporData = (params, opsi) =>
  useQuery({ ...query(k.eksporData(params), (o) => api.eksporData(params, o)), ...opsi });

// Unduh Excel: hasil {berkas: Blob, nama}; halaman yang menyimpannya ke perangkat.
// variabel: params (filter + cakupan)
export const useUnduhExcel = (opsi) =>
  useMutation({ mutationFn: (params) => api.unduhExcel(params), ...opsi });

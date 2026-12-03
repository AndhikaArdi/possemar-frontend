import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import * as api from '@apis/admin/moderasi';
import { kunciQuery } from '@apis/kunciQuery';
import { ambilData, opsiHalaman, useMutasi } from '../bantu';

const k = kunciQuery.admin;

// Menyembunyikan/memunculkan ulasan mengubah daftar ulasan admin, antrean moderasi (badge),
// laporan ulasan, dan ulasan yang tampil di sisi publik.
const SEGARKAN_MODERASI = [
  ['admin', 'ulasan'],
  ['admin', 'ulasan-disembunyikan'],
  ['admin', 'laporan-ulasan'],
  k.statusRingkasan(),
  kunciQuery.publik.semua,
];

export const useUlasanAdmin = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.ulasan(params), api.ulasan, params), ...opsi });

export const useDetailUlasanAdmin = (id, opsi) =>
  useQuery({
    queryKey: k.detailUlasan(id),
    queryFn: ({ signal }) => api.detailUlasan(id, { signal }),
    select: ambilData,
    enabled: id !== undefined && id !== null,
    ...opsi,
  });

// variabel: {id, alasan, keterangan?}
export const useSembunyikanUlasan = () =>
  useMutasi(({ id, ...badan }) => api.sembunyikan(id, badan), SEGARKAN_MODERASI);

// variabel: id
export const useMunculkanUlasan = () => useMutasi((id) => api.munculkan(id), SEGARKAN_MODERASI);

// variabel: {id, alasan?, keterangan?}
export const useTetapSembunyikanUlasan = () =>
  useMutasi(({ id, ...badan }) => api.tetapSembunyikan(id, badan), SEGARKAN_MODERASI);

export const useUlasanDisembunyikan = (params, opsi) =>
  useInfiniteQuery({
    ...opsiHalaman(k.ulasanDisembunyikan(params), api.ulasanDisembunyikan, params),
    ...opsi,
  });

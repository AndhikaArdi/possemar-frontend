import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import * as api from '@apis/admin/laporan';
import { kunciQuery } from '@apis/kunciQuery';
import { ambilData, opsiHalaman, useMutasi, useMutasiIdempoten } from '../bantu';

const k = kunciQuery.admin;
const ada = (nilai) => nilai !== undefined && nilai !== null;

const detail = (queryKey, ambil, id) => ({
  queryKey,
  queryFn: ({ signal }) => ambil(id, { signal }),
  select: ambilData,
  enabled: ada(id),
});

export const useLaporanUlasan = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.laporanUlasan(params), api.laporanUlasan, params), ...opsi });

export const useDetailLaporanUlasan = (reviewId, opsi) =>
  useQuery({
    ...detail(k.detailLaporanUlasan(reviewId), api.detailLaporanUlasan, reviewId),
    ...opsi,
  });

// variabel: reviewId
export const useTinjauLaporanUlasan = () =>
  useMutasi(
    (reviewId) => api.tinjauLaporanUlasan(reviewId),
    [['admin', 'laporan-ulasan'], k.statusRingkasan()],
  );

export const useLaporanTempat = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.laporanTempat(params), api.laporanTempat, params), ...opsi });

// variabel: id
export const useTinjauLaporanTempat = () =>
  useMutasi(
    (id) => api.tinjauLaporanTempat(id),
    [['admin', 'laporan-tempat'], ['admin', 'data-kantor-pos'], k.statusRingkasan()],
  );

export const useLaporanSaran = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.laporanSaran(params), api.laporanSaran, params), ...opsi });

export const useDetailLaporanSaran = (id, opsi) =>
  useQuery({ ...detail(k.detailLaporanSaran(id), api.detailLaporanSaran, id), ...opsi });

// variabel: {id, judul, isi}. Bertanda IK.
export const useBalasLaporanSaran = () =>
  useMutasiIdempoten(
    ({ id, ...badan }, kunci) => api.balas(id, badan, kunci),
    [['admin', 'laporan-saran'], ['admin', 'balasan-laporan'], k.statusRingkasan()],
  );

export const useBalasanLaporan = (params, opsi) =>
  useInfiniteQuery({
    ...opsiHalaman(k.balasanLaporan(params), api.balasanLaporan, params),
    ...opsi,
  });

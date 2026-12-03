import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import * as api from '@apis/publik';
import { SEGAR_PUBLIK_MS } from '@apis/queryClient';
import { kunciQuery } from '@apis/kunciQuery';
import { ambilData, ambilDaftar, opsiHalaman } from './bantu';

const k = kunciQuery.publik;
const segar = { staleTime: SEGAR_PUBLIK_MS };

export const useBeranda = (opsi) =>
  useQuery({
    queryKey: k.beranda(),
    queryFn: ({ signal }) => api.beranda({ signal }),
    select: ambilData,
    ...segar,
    ...opsi,
  });

export const useRanking = (aspek, params, opsi) =>
  useInfiniteQuery({
    ...opsiHalaman(k.ranking(aspek, params), (p, o) => api.ranking(aspek, p, o), params),
    enabled: Boolean(aspek),
    ...segar,
    ...opsi,
  });

export const useUlasanTerbaru = (params, opsi) =>
  useInfiniteQuery({
    ...opsiHalaman(k.ulasanTerbaru(params), api.ulasanTerbaru, params),
    ...segar,
    ...opsi,
  });

// Recent Reviews: halaman pertama datang dari GET /beranda; hook ini memuat halaman sesudahnya
export const useUlasanTerbaruLanjutan = (kursorAwal, { enabled = true, ...opsi } = {}) =>
  useInfiniteQuery({
    ...opsiHalaman([...k.ulasanTerbaru(), 'setelah', kursorAwal], api.ulasanTerbaru, {}),
    initialPageParam: kursorAwal,
    enabled: Boolean(kursorAwal) && enabled,
    ...segar,
    ...opsi,
  });

export const useRingkasanKantor = (opsi) =>
  useQuery({
    queryKey: k.ringkasanKantor(),
    queryFn: ({ signal }) => api.ringkasanKantor({ signal }),
    select: ambilData,
    ...segar,
    ...opsi,
  });

export const useKantor = (id, opsi) =>
  useQuery({
    queryKey: k.kantor(id),
    queryFn: ({ signal }) => api.kantor(id, { signal }),
    select: ambilData,
    enabled: id !== undefined && id !== null,
    ...segar,
    ...opsi,
  });

export const useUlasanKantor = (id, params, opsi) =>
  useInfiniteQuery({
    ...opsiHalaman(k.ulasanKantor(id, params), (p, o) => api.ulasanKantor(id, p, o), params),
    enabled: id !== undefined && id !== null,
    ...segar,
    ...opsi,
  });

export const useKecamatan = (opsi) =>
  useQuery({
    queryKey: k.kecamatan(),
    queryFn: ({ signal }) => api.kecamatan({ signal }),
    select: ambilData,
    ...segar,
    ...opsi,
  });

export const useStatistikWilayah = (params, opsi) =>
  useQuery({
    queryKey: k.statistikWilayah(params),
    queryFn: ({ signal }) => api.statistikWilayah(params, { signal }),
    select: ambilData,
    ...segar,
    ...opsi,
  });

export const useLetsReview = (params, opsi) =>
  useQuery({
    queryKey: k.letsReview(params),
    queryFn: ({ signal }) => api.letsReview(params, { signal }),
    select: ambilDaftar,
    ...segar,
    ...opsi,
  });

export const useInfo = (opsi) =>
  useQuery({
    queryKey: k.info(),
    queryFn: ({ signal }) => api.info({ signal }),
    select: ambilData,
    ...segar,
    ...opsi,
  });

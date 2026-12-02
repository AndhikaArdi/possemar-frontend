import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import * as api from '@apis/notifikasi';
import { kunciQuery } from '@apis/kunciQuery';
import { ambilData, opsiHalaman, useMutasi } from './bantu';

const k = kunciQuery.notifikasi;

export const JEDA_PERIKSA_LONCENG_MS = 60_000;

export const useDaftarNotifikasi = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.daftar(params), api.daftar, params), ...opsi });

export const useJumlahBelumDibaca = (opsi) =>
  useQuery({
    queryKey: k.jumlahBelumDibaca(),
    queryFn: ({ signal }) => api.jumlahBelumDibaca({ signal }),
    select: ambilData,
    refetchInterval: JEDA_PERIKSA_LONCENG_MS,
    ...opsi,
  });

export const useTandaiNotifikasiDibaca = () => useMutasi(api.tandaiDibaca, [k.semua]);

export const useTandaiSemuaNotifikasiDibaca = () => useMutasi(api.tandaiSemuaDibaca, [k.semua]);

export const useDaftarPesan = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.pesan(params), api.pesan, params), ...opsi });

export const useDetailPesan = (balasanId, opsi) =>
  useQuery({
    queryKey: k.detailPesan(balasanId),
    queryFn: ({ signal }) => api.detailPesan(balasanId, { signal }),
    select: ambilData,
    enabled: balasanId !== undefined && balasanId !== null,
    ...opsi,
  });

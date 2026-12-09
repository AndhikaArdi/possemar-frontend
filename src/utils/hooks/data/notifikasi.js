import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query';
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

// Server menandai notifikasi surat dibaca saat surat dibuka: badge, daftar notifikasi, dan
// daftar pesan disegarkan. Kunci surat itu sendiri tidak ikut, agar tidak dimuat ulang terus.
const bukanSuratIni = (query) => {
  const [, bagian, ketiga] = query.queryKey;
  return bagian !== 'pesan' || typeof ketiga === 'object';
};

export const useDetailPesan = (balasanId, opsi) => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: k.detailPesan(balasanId),
    queryFn: async ({ signal }) => {
      const isi = await api.detailPesan(balasanId, { signal });
      queryClient.invalidateQueries({ queryKey: k.semua, predicate: bukanSuratIni });
      return isi;
    },
    select: ambilData,
    enabled: balasanId !== undefined && balasanId !== null,
    ...opsi,
  });
};

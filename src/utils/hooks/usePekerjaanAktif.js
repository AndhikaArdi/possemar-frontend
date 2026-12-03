import { useQuery } from '@tanstack/react-query';
import * as api from '@apis/admin/pekerjaan';
import { kunciQuery } from '@apis/kunciQuery';
import { ambilData } from './data/bantu';

export const JEDA_PANTAU_PEKERJAAN_MS = 15_000;
export const JEDA_PANTAU_CEPAT_MS = 5_000;

export const jedaPantau = (cepat, adaPekerjaan) =>
  cepat && adaPekerjaan ? JEDA_PANTAU_CEPAT_MS : JEDA_PANTAU_PEKERJAAN_MS;

export const usePekerjaanAktif = ({ cepat = false, ...opsi } = {}) =>
  useQuery({
    queryKey: kunciQuery.admin.pekerjaan.aktif(),
    queryFn: ({ signal }) => api.aktif({ signal }),
    select: ambilData,
    staleTime: 0,
    refetchInterval: (q) => jedaPantau(cepat, Boolean(q.state.data?.data)),
    ...opsi,
  });

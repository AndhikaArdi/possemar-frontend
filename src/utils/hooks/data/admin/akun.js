import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import * as api from '@apis/admin/akun';
import { kunciQuery } from '@apis/kunciQuery';
import { ambilDaftar, opsiHalaman, useMutasi } from '../bantu';

const k = kunciQuery.admin;
const SEGARKAN_AKUN = [
  ['admin', 'akun'],
  ['admin', 'log'],
];

export const useDaftarAkunAdmin = (params, opsi) =>
  useQuery({
    queryKey: k.akun(params),
    queryFn: ({ signal }) => api.daftarAkun(params, { signal }),
    select: ambilDaftar,
    ...opsi,
  });

// variabel: {nama, email, peran}. Hasil berisi kata sandi sementara: tampilkan sekali saja.
export const useTambahAkunAdmin = () => useMutasi(api.tambahAkun, SEGARKAN_AKUN);

// variabel: {id, peran?, aktif?, email?}
export const useUbahAkunAdmin = () =>
  useMutasi(({ id, ...badan }) => api.ubahAkun(id, badan), SEGARKAN_AKUN);

// variabel: id
export const useAturUlangSandiAdmin = () =>
  useMutasi((id) => api.aturUlangSandi(id), SEGARKAN_AKUN);

export const useLogAdmin = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.log(params), api.log, params), ...opsi });

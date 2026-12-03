import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import * as api from '@apis/admin/akun';
import { kunciQuery } from '@apis/kunciQuery';
import { gantiTokenAdmin, keluarAdmin, masukAdmin, perbaruiAdmin } from '@stores/sesiAdmin';
import { ambilDaftar, opsiHalaman, useMutasi } from '../bantu';

const k = kunciQuery.admin;
const SEGARKAN_AKUN = [
  ['admin', 'akun'],
  ['admin', 'log'],
];

export const useMasukAdmin = () =>
  useMutation({ mutationFn: api.masuk, onSuccess: (isi) => masukAdmin(isi.data) });

export const useKeluarAdmin = () =>
  useMutation({
    mutationFn: async () => {
      try {
        await api.keluar();
      } catch {
        // Diabaikan: yang penting token di perangkat ini dihapus
      }
      keluarAdmin();
    },
  });

export const useUbahProfilAdmin = () =>
  useMutation({ mutationFn: api.ubahSaya, onSuccess: (isi) => perbaruiAdmin(isi.data) });

export const useGantiKataSandiAdmin = () =>
  useMutation({
    mutationFn: api.gantiKataSandi,
    onSuccess: (isi) => gantiTokenAdmin(isi.data.token),
  });

export const useKeluarSemuaAdmin = () =>
  useMutation({ mutationFn: () => api.keluarSemua(), onSuccess: () => keluarAdmin() });

export const useDaftarAkunAdmin = (params, opsi) =>
  useQuery({
    queryKey: k.akun(params),
    queryFn: ({ signal }) => api.daftarAkun(params, { signal }),
    select: ambilDaftar,
    ...opsi,
  });

export const useTambahAkunAdmin = () => useMutasi((badan) => api.tambahAkun(badan), SEGARKAN_AKUN);

export const useUbahAkunAdmin = () =>
  useMutasi(({ id, ...badan }) => api.ubahAkun(id, badan), SEGARKAN_AKUN);

export const useAturUlangSandiAdmin = () =>
  useMutasi((id) => api.aturUlangSandi(id), SEGARKAN_AKUN);

export const useLogAdmin = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.log(params), api.log, params), ...opsi });

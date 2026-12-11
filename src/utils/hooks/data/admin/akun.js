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

// Galat ditampilkan di form atau halaman (bukan toast umum)
const GALAT_DI_TEMPAT = { meta: { galatDiTempat: true } };

export const useMasukAdmin = () =>
  useMutation({
    mutationFn: api.masuk,
    onSuccess: (isi) => masukAdmin(isi.data),
    ...GALAT_DI_TEMPAT,
  });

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
  useMutation({
    mutationFn: api.ubahSaya,
    onSuccess: (isi) => perbaruiAdmin(isi.data),
    ...GALAT_DI_TEMPAT,
  });

export const useGantiKataSandiAdmin = () =>
  useMutation({
    mutationFn: api.gantiKataSandi,
    onSuccess: (isi) => gantiTokenAdmin(isi.data.token),
    ...GALAT_DI_TEMPAT,
  });

export const useKeluarSemuaAdmin = () =>
  useMutation({
    mutationFn: () => api.keluarSemua(),
    onSuccess: () => keluarAdmin(),
    ...GALAT_DI_TEMPAT,
  });

export const useDaftarAkunAdmin = (params, opsi) =>
  useQuery({
    queryKey: k.akun(params),
    queryFn: ({ signal }) => api.daftarAkun(params, { signal }),
    select: ambilDaftar,
    ...opsi,
  });

// Kata sandi sementara hanya boleh tampil sekali (fitur_admin_akun.md 5): hasil mutation tidak
// disimpan di cache (gcTime 0) dan halaman menghapusnya dari state setelah dialog ditutup.
const SEKALI = { gcTime: 0, ...GALAT_DI_TEMPAT };

// variabel: {nama, email, peran} → {akun, kata_sandi_sementara}
export const useTambahAkunAdmin = () =>
  useMutasi((badan) => api.tambahAkun(badan), SEGARKAN_AKUN, SEKALI);

// variabel: {id, peran?, aktif?, email?}
export const useUbahAkunAdmin = () =>
  useMutasi(({ id, ...badan }) => api.ubahAkun(id, badan), SEGARKAN_AKUN, GALAT_DI_TEMPAT);

// variabel: id → {kata_sandi_sementara}
export const useAturUlangSandiAdmin = () =>
  useMutasi((id) => api.aturUlangSandi(id), SEGARKAN_AKUN, SEKALI);

export const useLogAdmin = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.log(params), api.log, params), ...opsi });

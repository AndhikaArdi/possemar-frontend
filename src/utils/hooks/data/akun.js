import { useMutation } from '@tanstack/react-query';
import * as api from '@apis/akun';
import { keluarUser, masukUser } from '@stores/sesiUser';

export const useDaftar = () =>
  useMutation({ mutationFn: api.daftar, onSuccess: (isi) => masukUser(isi.data) });

export const useMasuk = () =>
  useMutation({ mutationFn: api.masuk, onSuccess: (isi) => masukUser(isi.data) });

export const useMasukGoogle = () =>
  useMutation({ mutationFn: api.masukGoogle, onSuccess: (isi) => masukUser(isi.data) });

export const useKeluar = () =>
  useMutation({
    mutationFn: async () => {
      try {
        await api.keluar();
      } catch {
        // Diabaikan: yang penting token di perangkat ini dihapus
      }
      keluarUser();
    },
  });

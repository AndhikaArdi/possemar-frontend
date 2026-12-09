import { useMutation } from '@tanstack/react-query';
import * as api from '@apis/akun';
import { keluarUser, masukUser } from '@stores/sesiUser';

// Galat masuk dan daftar ditampilkan di halaman Masuk & Daftar, bukan sebagai toast
const masukDenganToken = (mutationFn) => ({
  mutationFn,
  onSuccess: (isi) => masukUser(isi.data),
  meta: { galatDiTempat: true },
});

export const useDaftar = () => useMutation(masukDenganToken(api.daftar));

export const useMasuk = () => useMutation(masukDenganToken(api.masuk));

export const useMasukGoogle = () => useMutation(masukDenganToken(api.masukGoogle));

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

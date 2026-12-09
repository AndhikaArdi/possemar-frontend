import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '@apis/ulasan';
import { kunciQuery } from '@apis/kunciQuery';
import { useMutasi } from './bantu';

const SEGARKAN_ULASAN = [kunciQuery.publik.semua, ['saya', 'ulasan']];

// Galat kirim/ubah ulasan dan laporan ditampilkan di form atau dialog, bukan sebagai toast
const GALAT_DI_FORM = { meta: { galatDiTempat: true } };

// variabel: {kantorId, rating, teks, foto}
export const useKirimUlasan = () =>
  useMutasi(({ kantorId, ...isian }) => api.kirim(kantorId, isian), SEGARKAN_ULASAN, GALAT_DI_FORM);

// variabel: {id, rating, teks, foto, foto_hapus}
export const useUbahUlasan = () =>
  useMutasi(({ id, ...isian }) => api.ubah(id, isian), SEGARKAN_ULASAN, GALAT_DI_FORM);

// variabel: id
export const useHapusUlasan = () => useMutasi(api.hapus, SEGARKAN_ULASAN);

// Cache daftar ulasan Detail Lokasi: ['publik', 'kantor-pos', id, 'ulasan', params]
const daftarUlasanKantor = (q) =>
  q.queryKey[0] === 'publik' && q.queryKey[1] === 'kantor-pos' && q.queryKey[3] === 'ulasan';

const tandaiDiCache = (id, aktif) => (data) =>
  data && {
    ...data,
    pages: data.pages.map((halaman) => ({
      ...halaman,
      data: halaman.data.map((u) =>
        u.id === id && u.saya.membantu !== aktif
          ? {
              ...u,
              jumlah_membantu: Math.max(0, u.jumlah_membantu + (aktif ? 1 : -1)),
              saya: { ...u.saya, membantu: aktif },
            }
          : u,
      ),
    })),
  };

// Tanda "membantu". Server hanya menjawab 204, jadi jumlah dan saya.membantu diperbarui langsung
// di cache; bila gagal dikembalikan seperti semula (pesan galat lewat toast).
// variabel: {id, aktif}
export const useMembantu = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, aktif }) => (aktif ? api.tandaiMembantu(id) : api.batalMembantu(id)),
    onMutate: async ({ id, aktif }) => {
      await queryClient.cancelQueries({ predicate: daftarUlasanKantor });
      const cadangan = queryClient.getQueriesData({ predicate: daftarUlasanKantor });
      queryClient.setQueriesData({ predicate: daftarUlasanKantor }, tandaiDiCache(id, aktif));
      return { cadangan };
    },
    onError: (_galat, _variabel, konteks) =>
      konteks?.cadangan.forEach(([kunci, data]) => queryClient.setQueryData(kunci, data)),
  });
};

// Galat laporan ditampilkan di dialog. variabel: {id, alasan}
export const useLaporkanUlasan = () =>
  useMutasi(({ id, ...badan }) => api.laporkan(id, badan), [], GALAT_DI_FORM);

// variabel: {kantorId, jenis, isi?}
export const useLaporkanTempat = () =>
  useMutasi(({ kantorId, ...badan }) => api.laporkanTempat(kantorId, badan), [], GALAT_DI_FORM);

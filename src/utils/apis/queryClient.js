import { MutationCache, QueryClient } from '@tanstack/react-query';
import { beritahu } from '@helpers/notifikasi';
import { apakahGalatApi } from './galat';

export const JEDA_PESAN_DISIAPKAN_MS = 4_000;
export const JUMLAH_COBA_ULANG = 2;

export const SEGAR_BAWAAN_MS = 30_000;
export const SEGAR_PUBLIK_MS = 5 * 60_000;

const KODE_SEMENTARA = new Set([
  'WAKTU_HABIS',
  'JARINGAN_GAGAL',
  'RESPON_TIDAK_DIKENAL',
  'GALAT_SERVER',
  'LAYANAN_LUAR_GAGAL',
]);

export const galatSementara = (galat) => apakahGalatApi(galat) && KODE_SEMENTARA.has(galat.kode);

// jumlahGagal: 0 pada kegagalan pertama → percobaan total paling banyak 1 + 2
export const bolehCobaUlang = (jumlahGagal, galat) =>
  jumlahGagal < JUMLAH_COBA_ULANG && galatSementara(galat);

// Jeda sebelum coba ulang: 1 detik, lalu 2 detik (sama dengan bawaan React Query)
export const jedaCobaUlang = (jumlahGagal) => Math.min(1000 * 2 ** jumlahGagal, 30_000);

export const buatQueryClient = () =>
  new QueryClient({
    mutationCache: new MutationCache({ onError: tanganiGalatMutasi }),
    defaultOptions: {
      queries: {
        retry: bolehCobaUlang,
        retryDelay: jedaCobaUlang,
        staleTime: SEGAR_BAWAAN_MS,

        networkMode: 'always',
      },
      mutations: {
        retry: false,
        networkMode: 'always',
      },
    },
  });

export const tanganiGalatMutasi = (galat, _variabel, _konteks, mutasi) => {
  if (mutasi?.meta?.galatDiTempat || apakahGalatApi(galat, 'SESI_BERAKHIR')) return;
  beritahu.galat(galat);
};

const queryClient = buatQueryClient();

export default queryClient;

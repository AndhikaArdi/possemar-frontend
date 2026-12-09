import * as api from '@apis/laporanSaran';
import { useMutasi } from './bantu';

// Galat ditampilkan di form (validasi, 429, sesi berakhir), bukan toast umum
export const useKirimLaporanSaran = () =>
  useMutasi(api.kirim, [], { meta: { galatDiTempat: true } });

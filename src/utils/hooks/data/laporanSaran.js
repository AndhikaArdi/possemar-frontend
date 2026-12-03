import * as api from '@apis/laporanSaran';
import { useMutasi } from './bantu';

export const useKirimLaporanSaran = () => useMutasi(api.kirim);

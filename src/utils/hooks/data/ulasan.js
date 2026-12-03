import * as api from '@apis/ulasan';
import { kunciQuery } from '@apis/kunciQuery';
import { useMutasi } from './bantu';

const SEGARKAN_ULASAN = [kunciQuery.publik.semua, ['saya', 'ulasan']];

// variabel: {kantorId, rating, teks, foto}
export const useKirimUlasan = () =>
  useMutasi(({ kantorId, ...isian }) => api.kirim(kantorId, isian), SEGARKAN_ULASAN);

// variabel: {id, rating, teks, foto, foto_hapus}
export const useUbahUlasan = () =>
  useMutasi(({ id, ...isian }) => api.ubah(id, isian), SEGARKAN_ULASAN);

// variabel: id
export const useHapusUlasan = () => useMutasi(api.hapus, SEGARKAN_ULASAN);

// variabel: id
export const useTandaiMembantu = () => useMutasi(api.tandaiMembantu, SEGARKAN_ULASAN);

export const useBatalMembantu = () => useMutasi(api.batalMembantu, SEGARKAN_ULASAN);

// variabel: {id, alasan}
export const useLaporkanUlasan = () => useMutasi(({ id, ...badan }) => api.laporkan(id, badan));

// variabel: {kantorId, jenis, isi}
export const useLaporkanTempat = () =>
  useMutasi(({ kantorId, ...badan }) => api.laporkanTempat(kantorId, badan));

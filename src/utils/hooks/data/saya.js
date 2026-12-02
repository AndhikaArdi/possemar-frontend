import { useInfiniteQuery } from '@tanstack/react-query';
import * as api from '@apis/saya';
import { kunciQuery } from '@apis/kunciQuery';
import { opsiHalaman, useMutasi } from './bantu';

const k = kunciQuery.saya;

export const useUlasanSaya = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.ulasan(params), api.ulasan, params), ...opsi });

export const useFavorit = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.favorit(params), api.favorit, params), ...opsi });

const segarkanFavorit = (kantorId) => [['saya', 'favorit'], kunciQuery.publik.kantor(kantorId)];

export const useTambahFavorit = () => useMutasi(api.tambahFavorit, segarkanFavorit);

export const useHapusFavorit = () => useMutasi(api.hapusFavorit, segarkanFavorit);

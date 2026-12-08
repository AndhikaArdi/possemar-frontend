import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import * as api from '@apis/saya';
import { kunciQuery } from '@apis/kunciQuery';
import { gantiTokenUser, keluarUser, muatUlangSesiUser, perbaruiPengguna } from '@stores/sesiUser';
import { opsiHalaman, useMutasi } from './bantu';

const k = kunciQuery.saya;

// Galat ditampilkan di form atau dialog Profil, bukan sebagai toast
const GALAT_DI_TEMPAT = { meta: { galatDiTempat: true } };

const useSegarkanPublik = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: kunciQuery.publik.semua });
};

export const useUbahProfil = () => {
  const segarkanPublik = useSegarkanPublik();
  return useMutation({
    ...GALAT_DI_TEMPAT,
    mutationFn: api.ubahProfil,
    onSuccess: (isi) => {
      perbaruiPengguna(isi.data);
      return segarkanPublik();
    },
  });
};

export const useHapusAkun = () =>
  useMutation({ ...GALAT_DI_TEMPAT, mutationFn: api.hapusAkun, onSuccess: () => keluarUser() });

export const useUnggahFotoProfil = () => {
  const segarkanPublik = useSegarkanPublik();
  return useMutation({
    ...GALAT_DI_TEMPAT,
    mutationFn: (foto) => api.unggahFotoProfil(foto),
    onSuccess: (isi) => {
      perbaruiPengguna({ foto: isi.data.foto });
      return segarkanPublik();
    },
  });
};

export const useHapusFotoProfil = () => {
  const segarkanPublik = useSegarkanPublik();
  return useMutation({
    mutationFn: () => api.hapusFotoProfil(),
    onSuccess: () => Promise.all([muatUlangSesiUser(), segarkanPublik()]),
  });
};

export const useGantiKataSandi = () =>
  useMutation({
    ...GALAT_DI_TEMPAT,
    mutationFn: api.gantiKataSandi,
    onSuccess: (isi) => gantiTokenUser(isi.data.token),
  });

export const useHubungkanGoogle = () =>
  useMutation({
    ...GALAT_DI_TEMPAT,
    mutationFn: api.hubungkanGoogle,
    onSuccess: (isi) => perbaruiPengguna(isi.data),
  });

export const useSimpanLokasi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.simpanLokasi,
    onSuccess: (isi) => {
      perbaruiPengguna({ lokasi_tersimpan: isi.data.lokasi_tersimpan });
      return queryClient.invalidateQueries({ queryKey: ['publik', 'lets-review'] });
    },
  });
};

export const useUlasanSaya = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.ulasan(params), api.ulasan, params), ...opsi });

export const useFavorit = (params, opsi) =>
  useInfiniteQuery({ ...opsiHalaman(k.favorit(params), api.favorit, params), ...opsi });

// Id semua kantor pos favorit yang masih tersedia (tanda hati di peta). Halaman berikutnya
// dimuat otomatis sampai habis.
export const useIdFavorit = (aktif) => {
  const query = useFavorit({ batas: 100 }, { enabled: aktif });
  const { data, hasNextPage, isFetchingNextPage, fetchNextPage } = query;

  useEffect(() => {
    if (aktif && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [aktif, hasNextPage, isFetchingNextPage, fetchNextPage]);

  return useMemo(
    () => new Set(aktif ? (data?.daftar ?? []).filter((f) => f.tersedia).map((f) => f.id) : []),
    [aktif, data],
  );
};

const segarkanFavorit = (kantorId) => [['saya', 'favorit'], kunciQuery.publik.kantor(kantorId)];

export const useTambahFavorit = () => useMutasi((id) => api.tambahFavorit(id), segarkanFavorit);

export const useHapusFavorit = () => useMutasi((id) => api.hapusFavorit(id), segarkanFavorit);

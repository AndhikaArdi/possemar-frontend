import { create } from 'zustand';
import { apakahGalatApi } from '@apis/galat';
import { kunciQuery } from '@apis/kunciQuery';
import queryClient from '@apis/queryClient';
import * as apiSaya from '@apis/saya';
import { bacaToken, hapusToken, saatSesiBerakhir, simpanToken } from '@apis/token';

export const SESI_USER_AWAL = Object.freeze({ status: 'awal', pengguna: null });

export const useSesiUserStore = create(() => SESI_USER_AWAL);

const atur = (isi) => useSesiUserStore.setState(isi);
const keadaan = () => useSesiUserStore.getState();

const gantiPemilikData = () => {
  queryClient.removeQueries({ queryKey: kunciQuery.saya.semua });
  queryClient.removeQueries({ queryKey: kunciQuery.notifikasi.semua });
  queryClient.invalidateQueries({ queryKey: kunciQuery.publik.semua });
};

let pemeriksaan = null;

export const pastikanSesiUser = () => {
  const { status } = keadaan();
  if (status === 'login' || status === 'tamu') return Promise.resolve(keadaan());
  if (pemeriksaan) return pemeriksaan;
  if (!bacaToken('user')) {
    atur({ status: 'tamu', pengguna: null });
    return Promise.resolve(keadaan());
  }
  atur({ status: 'memuat' });
  pemeriksaan = queryClient
    .fetchQuery({
      queryKey: kunciQuery.saya.profil(),
      queryFn: ({ signal }) => apiSaya.profil({ signal }),
      staleTime: 0,
    })
    .then(
      (isi) => atur({ status: 'login', pengguna: isi.data }),
      (galat) => {
        const ditolak =
          apakahGalatApi(galat, 'SESI_BERAKHIR') || apakahGalatApi(galat, 'BELUM_MASUK');
        if (ditolak) hapusToken('user');
        atur({ status: ditolak ? 'tamu' : 'galat', pengguna: null });
      },
    )
    .then(() => {
      pemeriksaan = null;
      return keadaan();
    });
  return pemeriksaan;
};

export const masukUser = ({ token, pengguna }) => {
  simpanToken('user', token);
  atur({ status: 'login', pengguna });
  gantiPemilikData();
};

export const keluarUser = () => {
  hapusToken('user');
  atur({ status: 'tamu', pengguna: null });
  gantiPemilikData();
};

export const perbaruiPengguna = (ubah) => {
  const { pengguna } = keadaan();
  if (pengguna) atur({ pengguna: { ...pengguna, ...ubah } });
};

export const gantiTokenUser = (token) => simpanToken('user', token);

export const muatUlangSesiUser = () => {
  if (keadaan().status === 'login') atur({ status: 'awal' });
  return pastikanSesiUser();
};

let saatBerakhir = null;

export const aturSaatSesiUserBerakhir = (fn) => {
  saatBerakhir = fn;
  return () => {
    if (saatBerakhir === fn) saatBerakhir = null;
  };
};

saatSesiBerakhir((sisi) => {
  if (sisi !== 'user' || ['tamu', 'memuat'].includes(keadaan().status)) return;
  atur({ status: 'tamu', pengguna: null });
  gantiPemilikData();
  saatBerakhir?.();
});

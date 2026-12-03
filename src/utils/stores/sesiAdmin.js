import { create } from 'zustand';
import * as apiAkun from '@apis/admin/akun';
import { apakahGalatApi } from '@apis/galat';
import { kunciQuery } from '@apis/kunciQuery';
import queryClient from '@apis/queryClient';
import { bacaToken, hapusToken, saatSesiBerakhir, simpanToken } from '@apis/token';

export const SESI_ADMIN_AWAL = Object.freeze({ status: 'awal', admin: null });

export const useSesiAdminStore = create(() => SESI_ADMIN_AWAL);

const atur = (isi) => useSesiAdminStore.setState(isi);
const keadaan = () => useSesiAdminStore.getState();

const hapusDataAdmin = () => queryClient.removeQueries({ queryKey: kunciQuery.admin.semua });

const statusUntuk = (admin) => (admin.wajib_ganti_sandi ? 'wajibGanti' : 'login');

let pemeriksaan = null;

export const pastikanSesiAdmin = () => {
  const { status } = keadaan();
  if (['login', 'tamu', 'wajibGanti'].includes(status)) return Promise.resolve(keadaan());
  if (pemeriksaan) return pemeriksaan;
  if (!bacaToken('admin')) {
    atur({ status: 'tamu', admin: null });
    return Promise.resolve(keadaan());
  }
  atur({ status: 'memuat' });
  pemeriksaan = queryClient
    .fetchQuery({
      queryKey: kunciQuery.admin.saya(),
      queryFn: ({ signal }) => apiAkun.saya({ signal }),
      staleTime: 0,
    })
    .then(
      (isi) => atur({ status: statusUntuk(isi.data), admin: isi.data }),
      (galat) => {
        if (apakahGalatApi(galat, 'WAJIB_GANTI_SANDI')) {
          atur({ status: 'wajibGanti', admin: null });
          return;
        }
        const ditolak =
          apakahGalatApi(galat, 'SESI_BERAKHIR') || apakahGalatApi(galat, 'BELUM_MASUK');
        if (ditolak) hapusToken('admin');
        atur({ status: ditolak ? 'tamu' : 'galat', admin: null });
      },
    )
    .then(() => {
      pemeriksaan = null;
      return keadaan();
    });
  return pemeriksaan;
};

export const masukAdmin = ({ token, admin }) => {
  simpanToken('admin', token);
  hapusDataAdmin();
  atur({ status: statusUntuk(admin), admin });
};

export const keluarAdmin = () => {
  hapusToken('admin');
  atur({ status: 'tamu', admin: null });
  hapusDataAdmin();
};

export const perbaruiAdmin = (admin) => atur({ admin });

export const gantiTokenAdmin = (token) => {
  simpanToken('admin', token);
  atur({ status: 'awal' });
  return pastikanSesiAdmin();
};

let saatBerakhir = null;

export const aturSaatSesiAdminBerakhir = (fn) => {
  saatBerakhir = fn;
  return () => {
    if (saatBerakhir === fn) saatBerakhir = null;
  };
};

saatSesiBerakhir((sisi) => {
  if (sisi !== 'admin' || ['tamu', 'memuat'].includes(keadaan().status)) return;
  atur({ status: 'tamu', admin: null });
  hapusDataAdmin();
  saatBerakhir?.();
});

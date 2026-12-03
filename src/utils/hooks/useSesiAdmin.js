import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useStatusRingkasan } from '@hooks/data/admin/analitik';
import { useKeluarAdmin } from '@hooks/data/admin/akun';
import { beritahu } from '@helpers/notifikasi';
import { RUTE_MASUK_ADMIN } from '@routes/penjaga';
import { aturSaatSesiAdminBerakhir, pastikanSesiAdmin, useSesiAdminStore } from '@stores/sesiAdmin';
import { PESAN_SESI_BERAKHIR } from './useSesi';

const STATUS_TAMPIL = {
  awal: 'memuat',
  memuat: 'memuat',
  tamu: 'tamu',
  login: 'login',
  wajibGanti: 'wajibGanti',
  galat: 'tamu',
};

export const useSesiAdmin = () => {
  const status = useSesiAdminStore((s) => s.status);
  const admin = useSesiAdminStore((s) => s.admin);
  const login = status === 'login';
  const ringkasan = useStatusRingkasan({ enabled: login });
  const { mutateAsync: keluar } = useKeluarAdmin();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  useEffect(() => {
    pastikanSesiAdmin();
  }, []);

  useEffect(
    () =>
      aturSaatSesiAdminBerakhir(() => {
        beritahu.info(PESAN_SESI_BERAKHIR);
        navigate(`${RUTE_MASUK_ADMIN}?kembali=${encodeURIComponent(`${pathname}${search}`)}`);
      }),
    [navigate, pathname, search],
  );

  return {
    status: STATUS_TAMPIL[status],
    admin,
    jumlahAntrean: login ? (ringkasan.data?.antrean?.total ?? 0) : 0,
    keluar: () => keluar(),
  };
};

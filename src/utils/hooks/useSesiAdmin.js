import { useEffect } from 'react';
import { useStatusRingkasan } from '@hooks/data/admin/analitik';
import { useKeluarAdmin } from '@hooks/data/admin/akun';
import { pastikanSesiAdmin, useSesiAdminStore } from '@stores/sesiAdmin';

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

  useEffect(() => {
    pastikanSesiAdmin();
  }, []);

  return {
    status: STATUS_TAMPIL[status],
    admin,
    jumlahAntrean: login ? (ringkasan.data?.antrean?.total ?? 0) : 0,
    keluar: () => keluar(),
  };
};

import { useEffect } from 'react';
import { useKeluar } from '@hooks/data/akun';
import { useJumlahBelumDibaca } from '@hooks/data/notifikasi';
import { pastikanSesiUser, useSesiUserStore } from '@stores/sesiUser';

const STATUS_TAMPIL = {
  awal: 'memuat',
  memuat: 'memuat',
  tamu: 'tamu',
  login: 'login',
  galat: 'tamu',
};

export const useSesi = () => {
  const status = useSesiUserStore((s) => s.status);
  const pengguna = useSesiUserStore((s) => s.pengguna);
  const login = status === 'login';
  const jumlah = useJumlahBelumDibaca({ enabled: login });
  const { mutateAsync: keluar } = useKeluar();

  useEffect(() => {
    pastikanSesiUser();
  }, []);

  return {
    status: STATUS_TAMPIL[status],
    pengguna,
    jumlahPesanBelumDibaca: login ? (jumlah.data?.jumlah_pesan ?? 0) : 0,
    keluar: () => keluar(),
  };
};

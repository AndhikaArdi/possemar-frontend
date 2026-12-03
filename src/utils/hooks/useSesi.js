import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useKeluar } from '@hooks/data/akun';
import { useJumlahBelumDibaca } from '@hooks/data/notifikasi';
import { beritahu } from '@helpers/notifikasi';
import { aturSaatSesiUserBerakhir, pastikanSesiUser, useSesiUserStore } from '@stores/sesiUser';

export const PESAN_SESI_BERAKHIR = 'Sesi Anda berakhir. Silakan masuk lagi.';

// Server tidak terjangkau ('galat') ditampilkan seperti tamu sampai pemeriksaan berikutnya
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
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  useEffect(() => {
    pastikanSesiUser();
  }, []);

  // Sesi berakhir saat halaman terbuka: beri tahu; di Profil langsung ke halaman Masuk
  useEffect(
    () =>
      aturSaatSesiUserBerakhir(() => {
        beritahu.info(PESAN_SESI_BERAKHIR);
        if (pathname.startsWith('/profil')) {
          navigate(`/masuk?kembali=${encodeURIComponent(`${pathname}${search}`)}`);
        }
      }),
    [navigate, pathname, search],
  );

  return {
    status: STATUS_TAMPIL[status],
    pengguna,
    jumlahPesanBelumDibaca: login ? (jumlah.data?.jumlah_pesan ?? 0) : 0,
    keluar: () => keluar(),
  };
};

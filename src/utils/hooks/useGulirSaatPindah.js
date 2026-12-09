import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

// Pindah ke halaman lain (path berubah) mulai dari atas. Yang tidak digulir:
// - hanya ?parameter yang berubah (filter, tab, ?tulis=1 di halaman yang sama);
// - Kembali/Maju browser (POP), termasuk muat pertama: posisi diserahkan ke browser;
// - alamat dengan #id: halamannya sendiri menggulir ke bagian itu.
// Layout effect, jadi berjalan sebelum efek halaman yang menggulir ke bagian tertentu.
export const useGulirSaatPindah = () => {
  const { pathname, hash } = useLocation();
  const jenis = useNavigationType();
  const refPath = useRef(null);

  useLayoutEffect(() => {
    if (refPath.current === pathname) return;
    refPath.current = pathname;
    if (jenis !== 'POP' && !hash) window.scrollTo(0, 0);
  }, [pathname, hash, jenis]);
};

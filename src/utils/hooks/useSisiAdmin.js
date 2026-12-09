import { useLayoutEffect } from 'react';

// Mengaktifkan varian Tailwind `admin:` (tema admin versi tenang) selama komponen terpasang.
// Dipakai LayoutAdmin dan halaman Masuk admin (di luar tata letak admin).
export const useSisiAdmin = () => {
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.dataset.sisi = 'admin';
    return () => {
      delete html.dataset.sisi;
    };
  }, []);
};

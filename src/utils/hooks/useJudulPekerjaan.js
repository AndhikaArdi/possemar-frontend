import { useEffect, useRef } from 'react';
import { judulTabPekerjaan } from '@helpers/pekerjaan';

// Judul tab browser mengikuti pekerjaan ("(51/74) Perbarui Data", "✓ Selesai · …"), dan
// notifikasi browser saat pekerjaan berakhir bila admin sudah mengizinkan
// (fitur_admin_pembaruan_data.md 2.5). Judul lama dikembalikan saat halaman ditinggalkan.
export const useJudulPekerjaan = (pekerjaan, dasar) => {
  const judulAwal = useRef(null);
  const statusTadi = useRef(pekerjaan?.status ?? null);

  useEffect(() => {
    judulAwal.current ??= document.title;
    const awal = judulAwal.current;
    return () => {
      document.title = awal;
    };
  }, []);

  useEffect(() => {
    document.title = judulTabPekerjaan(pekerjaan, dasar);
  }, [pekerjaan, dasar]);

  useEffect(() => {
    const status = pekerjaan?.status ?? null;
    const berakhir = statusTadi.current === 'berjalan' && status && status !== 'berjalan';
    statusTadi.current = status;
    if (!berakhir || typeof Notification === 'undefined') return;
    if (Notification.permission !== 'granted') return;
    try {
      new Notification(judulTabPekerjaan(pekerjaan, dasar), {
        body: 'Hasilnya tersimpan di Riwayat Pembaruan Data.',
      });
    } catch {
      // Sebagian browser hanya mengizinkan notifikasi lewat service worker
    }
  }, [pekerjaan, dasar]);
};

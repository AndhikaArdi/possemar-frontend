import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Isian teks yang nilainya disimpan di URL tetapi dikirim setelah jeda (mis. cari): satu request
// per kata, bukan per huruf. nilaiUrl = nilai sekarang di URL; kirim(teksRapi) menulis URL.
// Bila URL berubah dari luar (Kembali, Hapus semua), isian ikut — kecuali itu hasil ketikan sendiri.
export const useIsianTertunda = (nilaiUrl, kirim, jedaMs = 300) => {
  const [teks, setTeks] = useState(nilaiUrl);
  // kirim boleh fungsi baru tiap render; jeda tidak diulang karenanya
  const refKirim = useRef(kirim);
  useLayoutEffect(() => {
    refKirim.current = kirim;
  });
  const [urlTadi, setUrlTadi] = useState(nilaiUrl);
  if (nilaiUrl !== urlTadi) {
    setUrlTadi(nilaiUrl);
    if (nilaiUrl !== teks.trim()) setTeks(nilaiUrl);
  }

  useEffect(() => {
    if (teks.trim() === nilaiUrl) return undefined;
    const t = setTimeout(() => refKirim.current(teks.trim()), jedaMs);
    return () => clearTimeout(t);
  }, [teks, nilaiUrl, jedaMs]);

  return [teks, setTeks];
};

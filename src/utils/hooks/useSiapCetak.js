import { useEffect, useState } from 'react';

const bingkai = (f) =>
  typeof window.requestAnimationFrame === 'function'
    ? window.requestAnimationFrame(f)
    : window.setTimeout(f, 16);
const batalBingkai = (id) =>
  typeof window.cancelAnimationFrame === 'function'
    ? window.cancelAnimationFrame(id)
    : window.clearTimeout(id);

// Halaman cetak siap dicetak (fitur_admin_ekspor.md 7 no. 2): data sudah dirender, font selesai
// dimuat, lalu dua bingkai gambar lewat (grafik SVG sudah tergambar di layar).
export const useSiapCetak = (dataSiap) => {
  const [siap, setSiap] = useState(false);
  useEffect(() => {
    if (!dataSiap) return undefined;
    let batal = false;
    const id = [];
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      id.push(
        bingkai(() => {
          id.push(
            bingkai(() => {
              if (!batal) setSiap(true);
            }),
          );
        }),
      );
    });
    return () => {
      batal = true;
      id.forEach(batalBingkai);
    };
  }, [dataSiap]);
  return Boolean(dataSiap) && siap;
};

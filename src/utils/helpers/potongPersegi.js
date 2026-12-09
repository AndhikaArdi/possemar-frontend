import { BATAS_FOTO_PROFIL } from '@data/batas';
import { bacaGambar, namaJpg } from './kompresGambar';

// Pemotong persegi. Gambar selalu menutupi bingkai berukuran `bingkai` px; zoom 1 = sisi
// terpendek gambar pas dengan bingkai. `posisi` {x, y} = letak pojok kiri atas gambar
// terhadap bingkai (selalu ≤ 0).

const jepit = (n, min, maks) => Math.min(maks, Math.max(min, n));

export const skalaTampil = ({ lebar, tinggi }, bingkai, zoom) =>
  (bingkai / Math.min(lebar, tinggi)) * zoom;

export const batasiPosisi = (posisi, ukuran, bingkai, zoom) => {
  const s = skalaTampil(ukuran, bingkai, zoom);
  return {
    x: jepit(posisi.x, bingkai - ukuran.lebar * s, 0),
    y: jepit(posisi.y, bingkai - ukuran.tinggi * s, 0),
  };
};

export const posisiTengah = (ukuran, bingkai, zoom = 1) => {
  const s = skalaTampil(ukuran, bingkai, zoom);
  return { x: (bingkai - ukuran.lebar * s) / 2, y: (bingkai - ukuran.tinggi * s) / 2 };
};

// Zoom baru; titik di tengah bingkai tetap menunjuk bagian gambar yang sama
export const posisiSetelahZoom = (posisi, ukuran, bingkai, zoomLama, zoomBaru) => {
  const lama = skalaTampil(ukuran, bingkai, zoomLama);
  const baru = skalaTampil(ukuran, bingkai, zoomBaru);
  const tengahX = (bingkai / 2 - posisi.x) / lama;
  const tengahY = (bingkai / 2 - posisi.y) / lama;
  return batasiPosisi(
    { x: bingkai / 2 - tengahX * baru, y: bingkai / 2 - tengahY * baru },
    ukuran,
    bingkai,
    zoomBaru,
  );
};

// Bagian gambar asli (px) yang dipotong
export const areaPotong = (posisi, ukuran, bingkai, zoom) => {
  const s = skalaTampil(ukuran, bingkai, zoom);
  const sisi = Math.min(bingkai / s, ukuran.lebar, ukuran.tinggi);
  return {
    sx: jepit(-posisi.x / s, 0, ukuran.lebar - sisi),
    sy: jepit(-posisi.y / s, 0, ukuran.tinggi - sisi),
    sisi,
  };
};

const tulisPotongan = (gambar, { sx, sy, sisi }, sisiPx, kualitas) =>
  new Promise((selesai, gagal) => {
    const kanvas = document.createElement('canvas');
    kanvas.width = sisiPx;
    kanvas.height = sisiPx;
    const ctx = kanvas.getContext('2d');
    if (!ctx) {
      gagal(new Error('Canvas tidak tersedia'));
      return;
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, sisiPx, sisiPx);
    ctx.drawImage(gambar, sx, sy, sisi, sisi, 0, 0, sisiPx, sisiPx);
    kanvas.toBlob(
      (blob) => (blob ? selesai(blob) : gagal(new Error('Foto gagal dipotong'))),
      'image/jpeg',
      kualitas,
    );
  });

// Berkas asli + area → File JPEG persegi 512 px (metadata EXIF tidak ikut). `baca` dan `tulis`
// bisa diganti (tes).
export const fotoPotongan = async (
  berkas,
  area,
  { baca = bacaGambar, tulis = tulisPotongan } = {},
) => {
  const gambar = await baca(berkas);
  try {
    const { sisiPx, kualitas } = BATAS_FOTO_PROFIL;
    const blob = await tulis(gambar, area, sisiPx, kualitas);
    return new File([blob], namaJpg(berkas.name), { type: 'image/jpeg' });
  } finally {
    gambar.close?.();
  }
};

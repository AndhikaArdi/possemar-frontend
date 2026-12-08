import { BATAS_FOTO } from '@data/batas';

// Ukuran baru dengan sisi terpanjang maks. `sisiMaks`; gambar kecil tidak diperbesar
export const ukuranMuat = (lebar, tinggi, sisiMaks) => {
  const skala = Math.min(1, sisiMaks / Math.max(lebar, tinggi));
  return {
    lebar: Math.max(1, Math.round(lebar * skala)),
    tinggi: Math.max(1, Math.round(tinggi * skala)),
  };
};

export const namaJpg = (nama) => `${String(nama || 'foto').replace(/\.[^./\\]+$/, '')}.jpg`;

// Langkah pengecilan: mulai dari 1280 px / 75%; bila hasilnya masih di atas batas kirim,
// kualitas lalu ukuran diturunkan
const LANGKAH = [
  [BATAS_FOTO.sisiMaksPx, BATAS_FOTO.kualitas],
  [BATAS_FOTO.sisiMaksPx, 0.6],
  [1024, 0.6],
  [800, 0.55],
];

// Orientasi EXIF dipakai saat membaca, lalu gambar ditulis ulang di canvas sehingga metadata
// (termasuk lokasi GPS) tidak ikut terkirim
export const bacaGambar = async (berkas) => {
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(berkas, { imageOrientation: 'from-image' });
  }
  const url = URL.createObjectURL(berkas);
  try {
    const gambar = new Image();
    gambar.src = url;
    await gambar.decode();
    return gambar;
  } finally {
    URL.revokeObjectURL(url);
  }
};

// Latar putih agar bagian transparan PNG tidak menjadi hitam di JPEG
const keJpeg = (gambar, lebar, tinggi, kualitas) =>
  new Promise((selesai, gagal) => {
    const kanvas = document.createElement('canvas');
    kanvas.width = lebar;
    kanvas.height = tinggi;
    const ctx = kanvas.getContext('2d');
    if (!ctx) {
      gagal(new Error('Canvas tidak tersedia'));
      return;
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, lebar, tinggi);
    ctx.drawImage(gambar, 0, 0, lebar, tinggi);
    kanvas.toBlob(
      (blob) => (blob ? selesai(blob) : gagal(new Error('Foto gagal dikecilkan'))),
      'image/jpeg',
      kualitas,
    );
  });

// File gambar -> File JPEG kecil siap diunggah. `baca` dan `tulis` bisa diganti (tes).
export const kecilkanFoto = async (berkas, { baca = bacaGambar, tulis = keJpeg } = {}) => {
  const gambar = await baca(berkas);
  try {
    let blob = null;
    for (const [sisi, kualitas] of LANGKAH) {
      const { lebar, tinggi } = ukuranMuat(gambar.width, gambar.height, sisi);
      blob = await tulis(gambar, lebar, tinggi, kualitas);
      if (blob.size <= BATAS_FOTO.ukuranKirimByte) break;
    }
    return new File([blob], namaJpg(berkas.name), { type: 'image/jpeg' });
  } finally {
    gambar.close?.();
  }
};

// Pratinjau foto baru memakai object URL; dilepas saat foto dibuang atau form ditutup
export const lepasPratinjau = (daftar) =>
  daftar.forEach((f) => f.berkas && URL.revokeObjectURL(f.pratinjau));

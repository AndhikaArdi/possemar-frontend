import { campurWarna } from './warnaData';

// Warna peta; tes memastikan sama dengan token di index.css
export const WARNA_PETA = Object.freeze({
  garis: '#7a3e12', // sogan
  terpilih: '#7a3e12', // sogan
  sorot: '#ffffff', // putih
  redup: '#2b1a10', // gelap
  bawaan: '#f0e2cc', // peta-terang
  kurangGaris: '#e6dfd3', // garis
  kurangLatar: '#f7f4ee', // krem
  skalaRendah: '#f0e2cc', // peta-terang
  skalaTinggi: '#7a3e12', // sogan
});

export const TOKEN_WARNA_PETA = Object.freeze({
  garis: 'sogan',
  terpilih: 'sogan',
  sorot: 'putih',
  redup: 'gelap',
  bawaan: 'peta-terang',
  kurangGaris: 'garis',
  kurangLatar: 'krem',
  skalaRendah: 'peta-terang',
  skalaTinggi: 'sogan',
});

// Tebal garis (px) dan kepekatan isi wilayah
export const GAYA_PETA = Object.freeze({
  isi: 0.65,
  garis: 1,
  garisSorot: 2,
  garisTerpilih: 4,
  redup: 0.35,
  // Peta bening (Hasil Pencarian): area gelap lebih pekat, garis kecamatan terpilih putus-putus
  redupBening: 0.5,
  garisBening: 3,
});

export const BATAS_SEMARANG = Object.freeze([
  [-7.1145, 110.2675],
  [-6.9282, 110.5089],
]);
export const PUSAT_SEMARANG = Object.freeze([-7.0213, 110.3882]);

// Peta hanya bisa digeser sampai sedikit di luar kota
export const BATAS_GESER = Object.freeze([
  [BATAS_SEMARANG[0][0] - 0.08, BATAS_SEMARANG[0][1] - 0.12],
  [BATAS_SEMARANG[1][0] + 0.08, BATAS_SEMARANG[1][1] + 0.12],
]);

// Skala sisi user: krem (nilai terendah yang tampil) -> sogan (tertinggi). null = "Data kurang"
export const warnaSkalaUser = (nilai, min, maks) => {
  if (nilai === null || nilai === undefined || !Number.isFinite(Number(nilai))) return null;
  const t = maks > min ? (Number(nilai) - min) / (maks - min) : 0.5;
  return campurWarna(WARNA_PETA.skalaRendah, WARNA_PETA.skalaTinggi, Math.min(1, Math.max(0, t)));
};

import { teksTerbaik } from './kontras';

// Warna grafik admin; tes memastikan sama dengan token di index.css
export const WARNA_DATA = Object.freeze({
  positif: '#2e5e8c',
  netral: '#cfc6b8',
  negatif: '#c2571a',
  tengah: '#f3ede3',
  ujungNegatif: '#c96e38',
  jumlah: '#7a3e12',
});

export const TOKEN_WARNA_DATA = Object.freeze({
  positif: 'data-positif',
  netral: 'data-netral',
  negatif: 'data-negatif',
  tengah: 'data-tengah',
  ujungNegatif: 'data-ujung-negatif',
  jumlah: 'sogan',
});

export const WARNA_SENTIMEN = Object.freeze({
  positif: WARNA_DATA.positif,
  netral: WARNA_DATA.netral,
  negatif: WARNA_DATA.negatif,
});

const keRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

const keHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

const campur = (dari, ke, t) => {
  const a = keRgb(dari);
  const b = keRgb(ke);
  return keHex(a.map((v, i) => v + (b[i] - v) * t));
};

export const campurWarna = campur;

const jepit = (n, min, maks) => Math.min(maks, Math.max(min, n));

const angkaSah = (n) => n !== null && n !== undefined && Number.isFinite(Number(n));

// Skor 0-100 divergen: oranye (0) -> krem (50) -> biru (100). null = "Data kurang".
export const warnaSkorData = (skor) => {
  if (!angkaSah(skor)) return null;
  const s = jepit(Number(skor), 0, 100);
  return s >= 50
    ? campur(WARNA_DATA.tengah, WARNA_DATA.positif, (s - 50) / 50)
    : campur(WARNA_DATA.ujungNegatif, WARNA_DATA.tengah, s / 50);
};

// % sebutan negatif: krem (0%) -> oranye (60% atau lebih)
export const warnaPersenNegatif = (persen) => {
  if (!angkaSah(persen)) return null;
  return campur(WARNA_DATA.tengah, WARNA_DATA.negatif, jepit(Number(persen), 0, 60) / 60);
};

// Jumlah ulasan: krem (0) -> cokelat (nilai terbesar di tampilan itu)
export const warnaJumlah = (jumlah, maks) => {
  if (!angkaSah(jumlah)) return null;
  const t = maks > 0 ? jepit(Number(jumlah) / maks, 0, 1) : 0;
  return campur(WARNA_DATA.tengah, WARNA_DATA.jumlah, t);
};

// Tiga kecamatan yang dibandingkan (urutan tetap, kanvas Peta Wilayah admin): gelap, emas tua, biru muda
export const WARNA_BANDING = Object.freeze(['#2b1a10', '#b08a2e', '#8fa9c4']);

export const TEKS_DATA = Object.freeze({ gelap: '#1f1a15', terang: '#ffffff' });

// Warna angka di atas sel/petak berwarna: gelap atau putih, mana yang kontrasnya lebih tinggi
export const teksDiAtas = (latar) => teksTerbaik(latar, [TEKS_DATA.gelap, TEKS_DATA.terang]);

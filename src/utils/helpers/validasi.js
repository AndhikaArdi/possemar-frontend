import { BATAS, BATAS_BIAYA_USD, BATAS_FOTO, BATAS_RATING } from '@data/batas';

// Fungsi periksa mengembalikan pesan galat (string) atau null bila sah

const jumlahKarakter = (teks) => Array.from(teks).length;

const desimalId = (n) => n.toFixed(2).replace('.', ',');

export const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// rapikan: spasi di awal/akhir tidak dihitung (kata sandi memakai rapikan: false)
export const periksaTeks = (
  nilai,
  { min = 0, maks = Infinity, wajib = min > 0, rapikan = true } = {},
) => {
  const teks = rapikan ? String(nilai ?? '').trim() : String(nilai ?? '');
  const n = jumlahKarakter(teks);
  if (n === 0) return wajib ? 'Wajib diisi.' : null;
  if (n < min) return `Minimal ${min} karakter.`;
  if (n > maks) return `Maksimal ${maks} karakter.`;
  return null;
};

export const periksaEmail = (nilai) => {
  const pesan = periksaTeks(nilai, { ...BATAS.email, wajib: true });
  if (pesan) return pesan;
  return POLA_EMAIL.test(String(nilai).trim()) ? null : 'Format email belum benar.';
};

export const periksaKataSandi = (nilai, sisi = 'user') =>
  periksaTeks(nilai, {
    ...(sisi === 'admin' ? BATAS.kataSandiAdmin : BATAS.kataSandiUser),
    rapikan: false,
  });

export const periksaUlangiKataSandi = (ulang, asli) => {
  if (!ulang) return 'Wajib diisi.';
  return ulang === asli ? null : 'Kata sandi tidak sama.';
};

export const periksaRating = (nilai) =>
  Number.isInteger(nilai) && nilai >= BATAS_RATING.min && nilai <= BATAS_RATING.maks
    ? null
    : 'Pilih bintang 1 sampai 5.';

// "1,50" atau "1.50" -> 1.5; teks yang bukan angka -> null
export const bacaAngka = (teks) => {
  const bersih = String(teks ?? '')
    .trim()
    .replace(',', '.');
  if (!/^\d+(\.\d+)?$/.test(bersih)) return null;
  return Number(bersih);
};

export const periksaBiayaUsd = (teks) => {
  const n = bacaAngka(teks);
  const { min, maks } = BATAS_BIAYA_USD;
  if (n === null || n < min || n > maks) {
    return `Isi angka antara ${desimalId(min)} dan ${desimalId(maks)}.`;
  }
  return null;
};

// sudahAda: jumlah foto lama yang tetap dipakai (saat mengubah ulasan)
export const periksaFoto = (berkas, sudahAda = 0) => {
  if (sudahAda + berkas.length > BATAS_FOTO.jumlahPerUlasan) {
    return `Maksimal ${BATAS_FOTO.jumlahPerUlasan} foto.`;
  }
  if (berkas.some((b) => !String(b.type).startsWith('image/')))
    return 'Berkas harus berupa gambar.';
  if (berkas.some((b) => b.size > BATAS_FOTO.ukuranAsliByte)) return 'Ukuran foto maksimal 10 MB.';
  return null;
};

// aturan: {namaIsian: (nilai, semua) => pesan | null}
export const periksaIsian = (nilai, aturan) => {
  const galat = {};
  Object.entries(aturan).forEach(([nama, periksa]) => {
    const pesan = periksa(nilai[nama], nilai);
    if (pesan) galat[nama] = pesan;
  });
  return { sah: Object.keys(galat).length === 0, galat };
};

// Galat VALIDASI_GAGAL dari server -> {namaIsian: pesan}
export const galatIsianServer = (galat) =>
  Object.fromEntries((galat?.rincian?.isian ?? []).map(({ nama, pesan }) => [nama, pesan]));

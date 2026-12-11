import { BATAS_MINIMAL_ULASAN } from '@data/batas';
import { angka, desimal, persen } from './format';

// Aturan angka sisi admin (fitur_admin_data_analitik.md 3–4, bentuk_respons_admin.md 1–2).
// Satu tempat untuk "Data kurang", teks perubahan, tren terputus, dan urutan.

export const TEKS_DATA_KURANG = 'Data kurang';

const sah = (n) => n !== null && n !== undefined && Number.isFinite(Number(n));

// Angka boleh ditampilkan: nilainya ada dan n (bila dikirim) minimal 5
export const adaData = (nilai, n) =>
  sah(nilai) && (n === undefined || n === null || Number(n) >= BATAS_MINIMAL_ULASAN);

// Teks nilai menurut jenis; null bila di bawah batas (komponen menulis "Data kurang")
const FORMAT = {
  rating: (v) => desimal(v, 1),
  persen: (v) => persen(v, 0),
  skor: (v) => angka(v),
  jumlah: (v) => angka(v),
};

export const teksNilai = (nilai, jenis, n) => {
  if (jenis === 'jumlah') return sah(nilai) ? FORMAT.jumlah(nilai) : null;
  return adaData(nilai, n) ? FORMAT[jenis](nilai) : null;
};

// Arah baik tiap jenis: rating dan skor naik = membaik; % negatif naik = memburuk
const NAIK_BAIK = { rating: true, skor: true, persen: false, jumlah: null };

const SATUAN = {
  rating: (v) => desimal(v, 1),
  skor: (v) => `${angka(v)} poin`,
  persen: (v) => `${angka(v)} poin`,
  jumlah: (v) => angka(v),
};

// Perubahan vs periode lalu → {simbol, teks, arah, labelAksesibel} atau null (tidak dihitung).
// arah: 'baik' | 'buruk' | 'tetap' | 'netral' (jumlah tidak dinilai baik/buruk)
export const teksPerubahan = (perubahan, jenis) => {
  if (!sah(perubahan)) return null;
  const v = Number(perubahan);
  const bulat = jenis === 'rating' ? Math.round(v * 10) / 10 : Math.round(v);
  const teks = SATUAN[jenis](Math.abs(bulat));
  if (bulat === 0) {
    return { simbol: '', teks, arah: 'tetap', labelAksesibel: `tidak berubah (${teks})` };
  }
  const naik = bulat > 0;
  const naikBaik = NAIK_BAIK[jenis];
  let arah = 'netral';
  if (naikBaik !== null) arah = naik === naikBaik ? 'baik' : 'buruk';
  const kata = naik ? 'naik' : 'turun';
  const nilaiArah = { baik: ', membaik', buruk: ', memburuk', netral: '' }[arah];
  return {
    simbol: naik ? '▲' : '▼',
    teks,
    arah,
    labelAksesibel: `${kata} ${teks}${nilaiArah}`,
  };
};

// Nilai satu titik tren; null bila n di bawah batas (digambar terputus, bukan nol)
export const nilaiTren = (titik, kunci) =>
  adaData(titik?.[kunci], titik?.n) ? Number(titik[kunci]) : null;

// [12, null, 15, 16] → [[0], [2, 3]]: potongan indeks berurutan yang punya nilai
export const segmenGaris = (nilai) => {
  const hasil = [];
  let sekarang = [];
  nilai.forEach((v, i) => {
    if (v === null || v === undefined) {
      if (sekarang.length) hasil.push(sekarang);
      sekarang = [];
    } else {
      sekarang.push(i);
    }
  });
  if (sekarang.length) hasil.push(sekarang);
  return hasil;
};

// Persen sebaran sentimen yang jumlahnya tepat 100 (sisa terbesar). Total 0 → semua 0.
export const persenSentimen = ({ positif = 0, netral = 0, negatif = 0 }) => {
  const nilai = [positif, netral, negatif].map(Number);
  const total = nilai.reduce((a, b) => a + b, 0);
  if (total <= 0) return { positif: 0, netral: 0, negatif: 0 };
  const mentah = nilai.map((v) => (v / total) * 100);
  const bulat = mentah.map(Math.floor);
  let sisa = 100 - bulat.reduce((a, b) => a + b, 0);
  mentah
    .map((v, i) => ({ i, pecahan: v - Math.floor(v) }))
    .sort((a, b) => b.pecahan - a.pecahan)
    .forEach(({ i }) => {
      if (sisa > 0) {
        bulat[i] += 1;
        sisa -= 1;
      }
    });
  return { positif: bulat[0], netral: bulat[1], negatif: bulat[2] };
};

// Urutkan menurut nilai; baris "Data kurang" (nilai null) selalu di bawah, apa pun arahnya.
// Seri: urutan semula dipertahankan (sort stabil).
export const urutkanDenganKurang = (daftar, ambilNilai, arah = 'turun') => {
  const ada = [];
  const kurang = [];
  daftar.forEach((b) => (sah(ambilNilai(b)) ? ada : kurang).push(b));
  const kali = arah === 'naik' ? 1 : -1;
  ada.sort((a, b) => (Number(ambilNilai(a)) - Number(ambilNilai(b))) * kali);
  return [...ada, ...kurang];
};

// "2026-03" → "Mar" (atau "Maret 2026" bila panjang); kunci bulan tren dari backend
export const labelBulan = (kode, panjang = false) => {
  const [tahun, bulan] = String(kode).split('-').map(Number);
  if (!tahun || !bulan) return String(kode);
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    month: panjang ? 'long' : 'short',
    ...(panjang ? { year: 'numeric' } : {}),
  }).format(new Date(Date.UTC(tahun, bulan - 1, 15)));
};

// Batas atas sumbu: kelipatan 10 di atas nilai terbesar, minimal `bawah`
export const batasAtasSumbu = (nilai, bawah = 10) => {
  const maks = Math.max(0, ...nilai.filter(sah).map(Number));
  return Math.max(bawah, Math.ceil(maks / 10) * 10);
};

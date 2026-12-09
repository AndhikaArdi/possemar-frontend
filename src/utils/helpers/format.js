const ZONA = 'Asia/Jakarta';
const MENIT = 60 * 1000;
const JAM = 60 * MENIT;

const kunciHari = (tanggal) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, dateStyle: 'short' }).format(tanggal);

const selisihHari = (dulu, sekarang) =>
  Math.round((Date.parse(kunciHari(sekarang)) - Date.parse(kunciHari(dulu))) / (24 * JAM));

export const waktuRelatif = (iso, sekarang = new Date()) => {
  const waktu = new Date(iso);
  if (Number.isNaN(waktu.getTime())) return '';
  const selisih = sekarang.getTime() - waktu.getTime();
  if (selisih < MENIT) return 'baru saja';
  if (selisih < JAM) return `${Math.floor(selisih / MENIT)} menit lalu`;
  const hari = selisihHari(waktu, sekarang);
  if (hari === 0) return `${Math.floor(selisih / JAM)} jam lalu`;
  if (hari === 1) return 'kemarin';
  if (hari < 7) return `${hari} hari lalu`;
  const tahunSama =
    waktu.toLocaleString('en-CA', { timeZone: ZONA, year: 'numeric' }) ===
    sekarang.toLocaleString('en-CA', { timeZone: ZONA, year: 'numeric' });
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: ZONA,
    day: 'numeric',
    month: 'short',
    ...(tahunSama ? {} : { year: 'numeric' }),
  }).format(waktu);
};

export const tanggalPanjang = (iso) => {
  const waktu = new Date(iso);
  if (Number.isNaN(waktu.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', { timeZone: ZONA, dateStyle: 'long' }).format(waktu);
};

export const potongTeks = (teks, maks) => {
  const huruf = Array.from(teks ?? '');
  return huruf.length > maks ? `${huruf.slice(0, maks).join('').trimEnd()}…` : huruf.join('');
};

export const tanggalPendek = (iso) => {
  const waktu = new Date(iso);
  if (Number.isNaN(waktu.getTime())) return '';
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: ZONA,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(waktu);
};

// "12 Nov 2026, 09.15 WIB"
export const tanggalJam = (iso) => {
  const waktu = new Date(iso);
  if (Number.isNaN(waktu.getTime())) return '';
  const jam = new Intl.DateTimeFormat('id-ID', {
    timeZone: ZONA,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(waktu);
  return `${tanggalPendek(waktu)}, ${jam} WIB`;
};

// '2026-11-30' menurut kalender WIB
export const kunciHariWib = (tanggal) => kunciHari(new Date(tanggal));

const KOSONG = '–';
const sah = (n) => n !== null && n !== undefined && Number.isFinite(Number(n));

const bilangan = (n, digit) =>
  new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: digit,
    maximumFractionDigits: digit,
  }).format(Number(n));

// 1234 -> "1.234"
export const angka = (n) => (sah(n) ? bilangan(Math.round(Number(n)), 0) : KOSONG);

// Rating 4.25 -> "4,3"
export const desimal = (n, digit = 1) => (sah(n) ? bilangan(n, digit) : KOSONG);

// Nilai sudah dalam persen: 12.5 -> "13%", dengan digit 1 -> "12,5%"
export const persen = (n, digit = 0) => (sah(n) ? `${bilangan(n, digit)}%` : KOSONG);

// Batas biaya: 1.5 -> "US$1,50"
export const usd = (n) => (sah(n) ? `US$${bilangan(n, 2)}` : KOSONG);

const memuat = (teks, bagian) =>
  teks.toLocaleLowerCase('id').includes(bagian.toLocaleLowerCase('id'));

// "Jl. …, Kel. X, Kec. Y, Kota Semarang 50xxx". Bagian yang sudah tertulis di alamat dari Google
// tidak diulang.
export const alamatLengkap = ({ alamat, kelurahan, kode_pos: kodePos }, namaKecamatan = null) => {
  const dasar = (alamat ?? '').trim();
  const bagian = dasar ? [dasar] : [];
  if (kelurahan && !memuat(dasar, kelurahan)) bagian.push(`Kel. ${kelurahan}`);
  if (namaKecamatan && !new RegExp(`kec(amatan|\\.)?\\s*${namaKecamatan}`, 'i').test(dasar)) {
    bagian.push(`Kec. ${namaKecamatan}`);
  }
  if (!memuat(dasar, 'Kota Semarang')) bagian.push('Kota Semarang');
  const teks = bagian.join(', ');
  return kodePos && !memuat(dasar, kodePos) ? `${teks} ${kodePos}` : teks;
};

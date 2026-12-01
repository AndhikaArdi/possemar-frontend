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

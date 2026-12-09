export const pathInternal = (path, cadangan = '/') =>
  typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')
    ? path
    : cadangan;

export const tujuanKembali = (nilai, { awalan = '/', tolak = [], cadangan = '/' } = {}) => {
  const path = pathInternal(nilai, null);
  if (!path) return cadangan;
  const tanpaQuery = path.split(/[?#]/)[0];
  const diArea =
    tanpaQuery === awalan || tanpaQuery.startsWith(awalan.endsWith('/') ? awalan : `${awalan}/`);
  const ditolak = tolak.some((t) => tanpaQuery === t || tanpaQuery.startsWith(`${t}/`));
  return diArea && !ditolak ? path : cadangan;
};

// Tombol Masuk yang membawa user kembali ke halaman ini setelah login
export const alamatMasuk = ({ pathname, search = '' }) => {
  const asal = `${pathname}${search}`;
  return asal === '/' ? '/masuk' : `/masuk?kembali=${encodeURIComponent(asal)}`;
};

const NAMA_HALAMAN = [
  ['/kantor-pos/', 'halaman kantor pos'],
  ['/profil', 'Profil'],
  ['/laporan-saran', 'Laporan & Saran'],
  ['/cari', 'Hasil Pencarian'],
  ['/terbaik/', 'Ranking aspek'],
  ['/lets-review', "Let's Review"],
  ['/hubungi-kami', 'Hubungi Kami'],
];

// Nama halaman asal untuk catatan "Setelah masuk, Anda kembali ke …"
export const namaHalamanAsal = (path) => {
  const tanpaQuery = String(path).split(/[?#]/)[0];
  return (
    NAMA_HALAMAN.find(([awalan]) => tanpaQuery.startsWith(awalan))?.[1] ?? 'halaman sebelumnya'
  );
};

// "Rute di Google Maps": URL dari Google bila memang alamat Google Maps; selain itu rute ke
// koordinat kantor pos; null bila keduanya tidak ada
const URL_GOOGLE_MAPS =
  /^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+\/|maps\.app\.goo\.gl\/)/i;

export const tautanRute = ({ url_google_maps: url, lat, lng }) => {
  if (typeof url === 'string' && URL_GOOGLE_MAPS.test(url)) return url;
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }
  return null;
};

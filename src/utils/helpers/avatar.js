export const JUMLAH_WARNA_AVATAR = 6;

export const inisial = (nama) => {
  const kata = String(nama ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);
  if (kata.length === 0) return '?';
  return kata
    .map((k) => Array.from(k)[0])
    .join('')
    .toUpperCase();
};

export const indeksWarnaAvatar = (id) =>
  Math.abs(Math.trunc(Number(id) || 0)) % JUMLAH_WARNA_AVATAR;

const ASAL_API = (import.meta.env.VITE_API_URL ?? '').trim().replace(/\/+$/, '');

// Foto unggahan dikirim server sebagai path /api/v1/…; alamat backend ditambahkan di sini
export const alamatFoto = (url) => {
  if (!url) return null;
  return url.startsWith('/') && !url.startsWith('//') ? `${ASAL_API}${url}` : url;
};

// Foto orang {jenis: 'unggahan'|'google'|'inisial', url, url_kecil, …} → URL untuk FotoOrang,
// atau null bila memakai inisial. `kecil` memilih versi 96 px (Kartu Ulasan, navbar).
export const urlFoto = (foto, { kecil = false } = {}) => {
  if (!foto || foto.jenis === 'inisial') return null;
  return alamatFoto(kecil ? (foto.url_kecil ?? foto.url) : foto.url);
};

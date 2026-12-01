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

// Foto pengguna dari GET /saya : {jenis: 'unggahan'|'google'|'inisial', url, inisial}.
// Mengembalikan URL untuk FotoOrang, atau null bila memakai inisial.
export const urlFoto = (foto) => (foto && foto.jenis !== 'inisial' ? (foto.url ?? null) : null);

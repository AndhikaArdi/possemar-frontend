// Masukan Tambah kantor pos (fitur_admin_kantor_pos.md 4 no. 1): Place ID atau tautan Google Maps
// yang memuat Place ID (parameter `query_place_id`). Dicek juga di backend (A-65).

export const POLA_PLACE_ID = /^(ChIJ|GhIJ)[A-Za-z0-9_-]{23}$/;
export const TEKS_TAUTAN_TANPA_ID =
  'Tautan ini tidak memuat Place ID. Salin Place ID-nya langsung.';
export const TEKS_FORMAT_SALAH = 'Place ID harus 27 karakter berawalan ChIJ atau GhIJ.';
export const TEKS_SUDAH_ADA = 'Place ID ini sudah ada di daftar target.';
export const BATAS_BIAYA_TAMBAH_USD = 0.5;

const placeIdDariTautan = (teks) => {
  try {
    return new URL(teks).searchParams.get('query_place_id');
  } catch {
    return null;
  }
};

// Hasil: {placeId, badan, galat}. badan = {place_id} atau {tautan} untuk A-65; galat = teks KP 4.
// placeIdAda: Set Place ID yang sudah jadi target (A-60).
export const bacaMasukanTambah = (teks, placeIdAda = new Set()) => {
  const bersih = teks.trim();
  if (!bersih) return { placeId: null, badan: null, galat: null };
  const tautan = /^https?:\/\//i.test(bersih);
  const placeId = tautan ? placeIdDariTautan(bersih) : bersih;
  if (tautan && !placeId) return { placeId: null, badan: null, galat: TEKS_TAUTAN_TANPA_ID };
  if (!POLA_PLACE_ID.test(placeId)) return { placeId: null, badan: null, galat: TEKS_FORMAT_SALAH };
  if (placeIdAda.has(placeId)) return { placeId, badan: null, galat: TEKS_SUDAH_ADA };
  return { placeId, badan: tautan ? { tautan: bersih } : { place_id: placeId }, galat: null };
};

// Langkah dialog menurut pekerjaan `tambah_kantor` (null = belum dimulai)
export const LANGKAH_TAMBAH = Object.freeze([
  { kunci: 'isi', label: 'Place ID' },
  { kunci: 'berjalan', label: 'Run Apify' },
  { kunci: 'pratinjau', label: 'Pratinjau' },
  { kunci: 'simpan', label: 'Simpan' },
]);

export const langkahTambah = (pekerjaan) => {
  if (!pekerjaan) return 'isi';
  if (pekerjaan.status === 'berjalan') return 'berjalan';
  if (pekerjaan.status === 'selesai') return pekerjaan.ringkasan?.disimpan ? 'simpan' : 'pratinjau';
  return 'berakhir'; // dibatalkan / gagal
};

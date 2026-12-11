// Pilihan dialog Ekspor (fitur_admin_ekspor.md 2–3; artboard "Ekspor Laporan")

// `beberapa` hanya di dialog; dikirim ke A-28/A-29 sebagai cakupan=kecamatan dengan id dipisah koma
export const CAKUPAN_EKSPOR = Object.freeze([
  { nilai: 'kota', label: 'Kota Semarang' },
  { nilai: 'kecamatan', label: 'Satu kecamatan' },
  { nilai: 'beberapa', label: 'Beberapa kecamatan' },
  { nilai: 'kantor_pos', label: 'Satu kantor pos' },
  { nilai: 'aspek', label: 'Satu aspek' },
]);

// Bagian PDF (3 no. 2–8); sampul selalu ada. Label bagian wilayah mengikuti cakupan.
export const BAGIAN_PDF = Object.freeze([
  { kunci: 'ringkasan', label: 'Ringkasan eksekutif' },
  { kunci: 'aspek', label: 'Skor per aspek' },
  { kunci: 'wilayah', label: 'Perbandingan wilayah' },
  { kunci: 'perhatian', label: 'Kantor pos perlu perhatian' },
  { kunci: 'tren', label: 'Tren bulanan' },
  { kunci: 'contoh', label: 'Contoh ulasan negatif' },
  { kunci: 'metode', label: 'Catatan metode dan keterbatasan' },
]);

export const LABEL_WILAYAH_PDF = Object.freeze({
  kota: 'Skor kecamatan × aspek',
  kecamatan: 'Perbandingan dengan rata-rata kota',
  kantor_pos: 'Profil aspek kantor pos',
  aspek: 'Skor aspek per kecamatan',
});

export const CONTOH_BAWAAN = 3;
export const CONTOH_MAKS = 5;
export const KECAMATAN_BEBERAPA = Object.freeze({ min: 2, maks: 16 });

// Pilihan alasan siap pakai untuk menyembunyikan ulasan dan kantor pos (kode KA9,
// fitur_admin_moderasi.md 3, fitur_admin_kantor_pos.md). Backend menyimpan teks gabungan
// label + keterangan; `lainnya` wajib diberi keterangan.
export const ALASAN_SEMBUNYIKAN_ULASAN = Object.freeze([
  Object.freeze({ kode: 'kata_kasar', label: 'Mengandung kata kasar atau tidak pantas' }),
  Object.freeze({ kode: 'spam_promosi', label: 'Spam atau promosi' }),
  Object.freeze({ kode: 'salah_tempat', label: 'Ulasan salah tempat' }),
  Object.freeze({ kode: 'foto_tidak_pantas', label: 'Foto tidak pantas' }),
  Object.freeze({ kode: 'data_pribadi', label: 'Mengandung data pribadi' }),
  Object.freeze({ kode: 'lainnya', label: 'Lainnya' }),
]);

export const ALASAN_SEMBUNYIKAN_KANTOR = Object.freeze([
  Object.freeze({ kode: 'tutup_permanen', label: 'Sudah tutup permanen' }),
  Object.freeze({ kode: 'pindah_digabung', label: 'Pindah lokasi / digabung' }),
  Object.freeze({ kode: 'bukan_kantor_pos', label: 'Bukan kantor pos' }),
  Object.freeze({ kode: 'lainnya', label: 'Lainnya' }),
]);

export const KODE_ALASAN_LAINNYA = 'lainnya';

// Penjelasan di dialog sembunyikan ulasan (Jelajah Ulasan dan Moderasi)
export const PENJELASAN_SEMBUNYIKAN_ULASAN =
  'Ulasan dan semua fotonya tidak tampil di sisi user dan tidak dihitung di statistik. ' +
  'Untuk ulasan web, pemiliknya melihat label "Disembunyikan oleh admin" dan alasan di bawah.';

const PETA = new Map(
  [...ALASAN_SEMBUNYIKAN_ULASAN, ...ALASAN_SEMBUNYIKAN_KANTOR].map((a) => [a.kode, a.label]),
);

// Kode tak dikenal (mis. teks lama) ditampilkan apa adanya
export const labelAlasanSembunyikan = (kode) => PETA.get(kode) ?? kode;

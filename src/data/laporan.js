export const ALASAN_LAPORAN_ULASAN = Object.freeze([
  Object.freeze({ kode: 'spam_promosi', label: 'Spam atau promosi' }),
  Object.freeze({ kode: 'kata_kasar', label: 'Mengandung kata kasar atau tidak pantas' }),
  Object.freeze({ kode: 'foto_tidak_pantas', label: 'Foto tidak pantas' }),
  Object.freeze({ kode: 'salah_tempat', label: 'Ulasan salah tempat' }),
]);

export const JENIS_LAPORAN_TEMPAT = Object.freeze([
  Object.freeze({ kode: 'jam_operasional', label: 'Jam operasional salah' }),
  Object.freeze({ kode: 'titik_lokasi', label: 'Titik lokasi di peta salah' }),
  Object.freeze({ kode: 'sudah_tutup', label: 'Kantor pos sudah tutup' }),
]);

export const TOPIK_LAPORAN_SARAN = Object.freeze([
  Object.freeze({ kode: 'data_kantor_pos', label: 'Data kantor pos salah' }),
  Object.freeze({ kode: 'ulasan_bermasalah', label: 'Ulasan bermasalah' }),
  Object.freeze({ kode: 'akun_login', label: 'Masalah akun atau login' }),
  Object.freeze({ kode: 'tampilan_error', label: 'Tampilan atau error di web' }),
  Object.freeze({ kode: 'saran_fitur', label: 'Saran fitur' }),
  Object.freeze({ kode: 'lainnya', label: 'Lainnya' }),
]);

const labelDari = (daftar) => {
  const peta = new Map(daftar.map((item) => [item.kode, item.label]));
  return (kode) => peta.get(kode) ?? null;
};

export const labelAlasanLaporan = labelDari(ALASAN_LAPORAN_ULASAN);
export const labelJenisLaporanTempat = labelDari(JENIS_LAPORAN_TEMPAT);
export const labelTopik = labelDari(TOPIK_LAPORAN_SARAN);

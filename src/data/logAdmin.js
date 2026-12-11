// Kelompok filter Aksi di Log Aktivitas (fitur_admin_akun.md 6.3: daftar tetap nilai `aksi`,
// filter per kelompok dengan label kanvas; A-11 menerima beberapa aksi dipisah koma)
export const KELOMPOK_AKSI = Object.freeze([
  {
    nilai: 'keamanan',
    label: 'Masuk dan keamanan',
    aksi: ['masuk', 'masuk_gagal', 'akun_dikunci', 'keluar_semua', 'ganti_sandi'],
  },
  {
    nilai: 'moderasi',
    label: 'Moderasi',
    aksi: [
      'sembunyikan_ulasan',
      'munculkan_ulasan',
      'tetap_sembunyikan_ulasan',
      'tandai_laporan_ditinjau',
      'balas_laporan',
    ],
  },
  {
    nilai: 'pekerjaan',
    label: 'Pembaruan dan analisis',
    aksi: [
      'mulai_perbarui_data',
      'setujui_tempat',
      'mulai_analisis',
      'mulai_analisis_ulang',
      'batalkan_pekerjaan',
      'hitung_ulang_statistik',
    ],
  },
  {
    nilai: 'kantor',
    label: 'Kantor pos dan target',
    aksi: [
      'ubah_kantor_pos',
      'sembunyikan_kantor_pos',
      'munculkan_kantor_pos',
      'ubah_target',
      'tambah_kantor_pos',
    ],
  },
  {
    nilai: 'akun',
    label: 'Akun admin',
    aksi: ['buat_admin', 'ubah_peran', 'nonaktifkan_admin', 'aktifkan_admin', 'atur_ulang_sandi'],
  },
  { nilai: 'ekspor', label: 'Ekspor', aksi: ['ekspor_laporan'] },
]);

// Warna lencana aksi (kanvas Log Aktivitas); aksi lain abu
export const WARNA_AKSI = Object.freeze({
  masuk_gagal: 'oranye',
  akun_dikunci: 'oranye',
  buat_admin: 'gelap',
  ubah_peran: 'gelap',
  nonaktifkan_admin: 'gelap',
  aktifkan_admin: 'gelap',
  atur_ulang_sandi: 'gelap',
  sembunyikan_ulasan: 'kuning',
  munculkan_ulasan: 'kuning',
  tetap_sembunyikan_ulasan: 'kuning',
  ubah_kantor_pos: 'kuning',
  sembunyikan_kantor_pos: 'kuning',
  munculkan_kantor_pos: 'kuning',
  ubah_target: 'kuning',
  mulai_perbarui_data: 'biru',
  setujui_tempat: 'biru',
  mulai_analisis: 'biru',
  mulai_analisis_ulang: 'biru',
  tambah_kantor_pos: 'biru',
});

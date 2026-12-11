import { labelTopik } from '@data/laporan';

// Aturan halaman Moderasi (fitur_admin_moderasi.md 2). Semua pilihan di URL: `tab`, `ditinjau`,
// `urut` (Laporan Ulasan), `buka` (ulasan/tiket yang terbuka di panel), dan untuk Laporan & Saran
// `bagian`, `dibalas`, `topik`, `admin` (Riwayat balasan). Ganti tab = pilihan lain kembali
// ke bawaan.

// `antrean` = kunci A-21 `antrean` untuk angka di tab. Laporan Ulasan dihitung per laporan
// (sama dengan badge menu), sedangkan daftarnya dikelompokkan per ulasan (Q2 6.11).
export const TAB_MODERASI = Object.freeze([
  {
    nilai: 'laporan-ulasan',
    label: 'Laporan Ulasan',
    antrean: 'laporan_ulasan',
    satuan: 'laporan belum ditinjau',
  },
  {
    nilai: 'laporan-tempat',
    label: 'Laporan Data Tempat',
    antrean: 'laporan_tempat',
    satuan: 'laporan belum ditinjau',
  },
  {
    nilai: 'laporan-saran',
    label: 'Laporan & Saran',
    antrean: 'laporan_saran',
    satuan: 'pesan belum dibalas',
  },
  {
    nilai: 'ulasan-disembunyikan',
    label: 'Ulasan Disembunyikan',
    antrean: 'ulasan_diedit',
    satuan: 'ulasan perlu ditinjau',
  },
]);

// A-46/A-49 `ditinjau` (tabel C): belum (bawaan) · sudah · semua
export const SARING_TINJAUAN = Object.freeze([
  { nilai: 'belum', label: 'Belum ditinjau' },
  { nilai: 'sudah', label: 'Sudah ditinjau' },
  { nilai: 'semua', label: 'Semua' },
]);

// A-46 `urut`: jumlah · terbaru
export const URUT_LAPORAN_ULASAN = Object.freeze([
  { nilai: 'jumlah', label: 'Laporan terbanyak' },
  { nilai: 'terbaru', label: 'Laporan terbaru' },
]);

// Laporan & Saran (2.3): sub-tab, saringan A-51 `dibalas` (bawaan `semua`, tabel C)
export const BAGIAN_SARAN = Object.freeze([
  { nilai: 'masuk', label: 'Pesan masuk' },
  { nilai: 'riwayat', label: 'Riwayat balasan' },
]);

export const SARING_BALAS = Object.freeze([
  { nilai: 'belum', label: 'Belum dibalas' },
  { nilai: 'sudah', label: 'Sudah dibalas' },
  { nilai: 'semua', label: 'Semua' },
]);

export const BAWAAN_MODERASI = Object.freeze({
  tab: 'laporan-ulasan',
  ditinjau: 'belum',
  urut: 'jumlah',
  bagian: 'masuk',
  dibalas: 'semua',
});

const angkaUrl = (cari, kunci) =>
  /^\d+$/.test(cari.get(kunci) ?? '') ? Number(cari.get(kunci)) : null;

const salahSatu = (nilai, daftar, bawaan) =>
  daftar.some((d) => d.nilai === nilai) ? nilai : bawaan;

export const bacaParamModerasi = (cari) => ({
  tab: salahSatu(cari.get('tab'), TAB_MODERASI, BAWAAN_MODERASI.tab),
  ditinjau: salahSatu(cari.get('ditinjau'), SARING_TINJAUAN, BAWAAN_MODERASI.ditinjau),
  urut: salahSatu(cari.get('urut'), URUT_LAPORAN_ULASAN, BAWAAN_MODERASI.urut),
  buka: angkaUrl(cari, 'buka'),
  bagian: salahSatu(cari.get('bagian'), BAGIAN_SARAN, BAWAAN_MODERASI.bagian),
  dibalas: salahSatu(cari.get('dibalas'), SARING_BALAS, BAWAAN_MODERASI.dibalas),
  topik: labelTopik(cari.get('topik')) ? cari.get('topik') : null,
  admin: angkaUrl(cari, 'admin'),
});

// Status tiket dari jumlah balasan (bukan kolom status, 2.3)
export const statusBalasan = (n) => {
  if (n === 0) return { label: 'Belum dibalas', warna: 'kuning' };
  return { label: n > 1 ? `${n} balasan` : 'Sudah dibalas', warna: 'biru' };
};

// Status satu kelompok laporan ulasan (A-46): ulasan sudah ditindak lebih dulu dari status tinjauan
export const statusLaporanUlasan = ({ ulasan, belum_ditinjau: belum }) => {
  if (ulasan.status_tampil === 'disembunyikan') return { label: 'Disembunyikan', warna: 'gelap' };
  if (ulasan.status_tampil === 'hilang') return { label: 'Hilang dari Google', warna: 'abu' };
  return belum > 0
    ? { label: 'Belum ditinjau', warna: 'kuning' }
    : { label: 'Sudah ditinjau', warna: 'biru' };
};

// Aturan halaman Moderasi (fitur_admin_moderasi.md 2). Semua pilihan di URL: `tab`, `ditinjau`,
// `urut` (Laporan Ulasan), `buka` (ulasan yang terbuka di panel). Ganti tab = pilihan lain kembali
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

export const BAWAAN_MODERASI = Object.freeze({
  tab: 'laporan-ulasan',
  ditinjau: 'belum',
  urut: 'jumlah',
});

const salahSatu = (nilai, daftar, bawaan) =>
  daftar.some((d) => d.nilai === nilai) ? nilai : bawaan;

export const bacaParamModerasi = (cari) => ({
  tab: salahSatu(cari.get('tab'), TAB_MODERASI, BAWAAN_MODERASI.tab),
  ditinjau: salahSatu(cari.get('ditinjau'), SARING_TINJAUAN, BAWAAN_MODERASI.ditinjau),
  urut: salahSatu(cari.get('urut'), URUT_LAPORAN_ULASAN, BAWAAN_MODERASI.urut),
  buka: /^\d+$/.test(cari.get('buka') ?? '') ? Number(cari.get('buka')) : null,
});

// Status satu kelompok laporan ulasan (A-46): ulasan sudah ditindak lebih dulu dari status tinjauan
export const statusLaporanUlasan = ({ ulasan, belum_ditinjau: belum }) => {
  if (ulasan.status_tampil === 'disembunyikan') return { label: 'Disembunyikan', warna: 'gelap' };
  if (ulasan.status_tampil === 'hilang') return { label: 'Hilang dari Google', warna: 'abu' };
  return belum > 0
    ? { label: 'Belum ditinjau', warna: 'kuning' }
    : { label: 'Sudah ditinjau', warna: 'biru' };
};

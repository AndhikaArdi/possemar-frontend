// Tampilan per jenis notifikasi: ikon, warna kotak ikon, dan keterangan tujuan tautan
export const JENIS_NOTIFIKASI = Object.freeze({
  balasan_laporan: Object.freeze({
    ikon: 'balas',
    warna: 'bg-chip-aktif text-sogan',
    tujuan: 'Buka di Pesan diterima',
  }),
  ulasan_disembunyikan: Object.freeze({
    ikon: 'sembunyi',
    warna: 'bg-peringatan text-peringatan-teks-2',
    tujuan: 'Buka Ulasan saya',
  }),
  ulasan_dimunculkan: Object.freeze({
    ikon: 'tampil',
    warna: 'bg-info text-info-teks-2',
    tujuan: 'Buka Ulasan saya',
  }),
});

export const jenisNotifikasi = (jenis) =>
  JENIS_NOTIFIKASI[jenis] ?? JENIS_NOTIFIKASI.balasan_laporan;

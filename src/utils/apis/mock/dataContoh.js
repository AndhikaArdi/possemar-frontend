const jamLalu = (jam) => new Date(Date.now() - jam * 60 * 60 * 1000).toISOString();

export const PENGGUNA_CONTOH = {
  id: 7,
  nama_tampilan: 'Budi Santoso',
  jumlah_ulasan: 4,
  foto: { jenis: 'inisial', url: null, inisial: 'BS' },
};

export const buatNotifikasiContoh = () => [
  {
    id: 105,
    jenis: 'balasan_laporan',
    isi: 'Tim PosSemar membalas laporan Anda tentang Saran fitur.',
    tautan: '/profil/pesan',
    dibaca_pada: null,
    dibuat_pada: jamLalu(2),
  },
  {
    id: 104,
    jenis: 'ulasan_disembunyikan',
    isi: 'Ulasan Anda untuk Kantor Pos F disembunyikan oleh admin. Alasan: berisi kata kasar.',
    tautan: '/profil/ulasan',
    dibaca_pada: null,
    dibuat_pada: jamLalu(26),
  },
  {
    id: 103,
    jenis: 'balasan_laporan',
    isi: 'Tim PosSemar membalas laporan Anda tentang Ulasan bermasalah.',
    tautan: '/profil/pesan',
    dibaca_pada: jamLalu(200),
    dibuat_pada: jamLalu(24 * 13),
  },
  {
    id: 102,
    jenis: 'ulasan_dimunculkan',
    isi: 'Ulasan Anda untuk Kantor Pos C tampil kembali.',
    tautan: '/profil/ulasan',
    dibaca_pada: jamLalu(400),
    dibuat_pada: jamLalu(24 * 21),
  },
  {
    id: 101,
    jenis: 'balasan_laporan',
    isi: 'Tim PosSemar membalas laporan Anda tentang Masalah akun atau login.',
    tautan: '/profil/pesan',
    dibaca_pada: jamLalu(600),
    dibuat_pada: jamLalu(24 * 27),
  },
];

export const JUMLAH_PESAN_BELUM_DIBACA_CONTOH = 1;

export const ADMIN_CONTOH = { id: 3, nama: 'Rina Admin', email: 'rina@example.com' };

export const JUMLAH_ANTREAN_CONTOH = 23;

export const DIPERBARUI_CONTOH = '2026-11-12T03:00:00Z';

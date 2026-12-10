export const bersihkan = (params = {}) =>
  Object.fromEntries(
    Object.entries(params ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  );

const id = (nilai) => String(nilai);

export const kunciQuery = Object.freeze({
  publik: {
    semua: ['publik'],
    beranda: () => ['publik', 'beranda'],
    ranking: (aspek, params) => ['publik', 'ranking', aspek, bersihkan(params)],
    ulasanTerbaru: (params) => ['publik', 'ulasan-terbaru', bersihkan(params)],
    ringkasanKantor: () => ['publik', 'kantor-pos', 'ringkasan'],
    kantor: (kantorId) => ['publik', 'kantor-pos', id(kantorId)],
    ulasanKantor: (kantorId, params) => [
      'publik',
      'kantor-pos',
      id(kantorId),
      'ulasan',
      bersihkan(params),
    ],
    kecamatan: () => ['publik', 'kecamatan'],
    statistikWilayah: (params) => ['publik', 'wilayah', bersihkan(params)],
    letsReview: (params) => ['publik', 'lets-review', bersihkan(params)],
    info: () => ['publik', 'info'],
  },
  saya: {
    semua: ['saya'],
    profil: () => ['saya', 'profil'],
    ulasan: (params) => ['saya', 'ulasan', bersihkan(params)],
    favorit: (params) => ['saya', 'favorit', bersihkan(params)],
  },
  notifikasi: {
    semua: ['notifikasi'],
    daftar: (params) => ['notifikasi', 'daftar', bersihkan(params)],
    jumlahBelumDibaca: () => ['notifikasi', 'jumlah-belum-dibaca'],
    pesan: (params) => ['notifikasi', 'pesan', bersihkan(params)],
    detailPesan: (balasanId) => ['notifikasi', 'pesan', id(balasanId)],
  },
  admin: {
    semua: ['admin'],
    saya: () => ['admin', 'saya'],
    // Akun admin dan log (Superuser)
    akun: (params) => ['admin', 'akun', bersihkan(params)],
    log: (params) => ['admin', 'log', bersihkan(params)],
    // Ringkasan dan analisis
    ringkasan: (filter) => ['admin', 'ringkasan', bersihkan(filter)],
    statusRingkasan: () => ['admin', 'ringkasan-status'],
    wilayah: (filter) => ['admin', 'wilayah', bersihkan(filter)],
    detailWilayah: (kecamatanId, params) => [
      'admin',
      'wilayah',
      id(kecamatanId),
      bersihkan(params),
    ],
    aspek: (aspek, filter) => ['admin', 'aspek', aspek, bersihkan(filter)],
    kantor: (params) => ['admin', 'kantor-pos', bersihkan(params)],
    analisisKantor: (kantorId, filter) => [
      'admin',
      'kantor-pos',
      id(kantorId),
      'analisis',
      bersihkan(filter),
    ],
    riwayatKantor: (kantorId, params) => [
      'admin',
      'kantor-pos',
      id(kantorId),
      'riwayat',
      bersihkan(params),
    ],
    eksporData: (params) => ['admin', 'ekspor', bersihkan(params)],
    // Jelajah ulasan dan moderasi
    ulasan: (params) => ['admin', 'ulasan', bersihkan(params)],
    detailUlasan: (ulasanId) => ['admin', 'ulasan', id(ulasanId)],
    ulasanDisembunyikan: (params) => ['admin', 'ulasan-disembunyikan', bersihkan(params)],
    laporanUlasan: (params) => ['admin', 'laporan-ulasan', bersihkan(params)],
    detailLaporanUlasan: (reviewId) => ['admin', 'laporan-ulasan', id(reviewId)],
    laporanTempat: (params) => ['admin', 'laporan-tempat', bersihkan(params)],
    laporanSaran: (params) => ['admin', 'laporan-saran', bersihkan(params)],
    detailLaporanSaran: (laporanId) => ['admin', 'laporan-saran', id(laporanId)],
    balasanLaporan: (params) => ['admin', 'balasan-laporan', bersihkan(params)],
    // Kantor pos dan target
    dataKantor: (params) => ['admin', 'data-kantor-pos', bersihkan(params)],
    pratinjauTambah: (pekerjaanId) => ['admin', 'tambah-kantor', id(pekerjaanId)],
    // Pekerjaan
    pekerjaan: {
      semua: ['admin', 'pekerjaan'],
      aktif: () => ['admin', 'pekerjaan', 'aktif'],
      persiapan: () => ['admin', 'pekerjaan', 'persiapan'],
      daftar: (params) => ['admin', 'pekerjaan', 'daftar', bersihkan(params)],
      detail: (pekerjaanId) => ['admin', 'pekerjaan', id(pekerjaanId)],
      tempat: (pekerjaanId, params) => [
        'admin',
        'pekerjaan',
        id(pekerjaanId),
        'tempat',
        bersihkan(params),
      ],
      batch: (pekerjaanId) => ['admin', 'pekerjaan', id(pekerjaanId), 'batch'],
      terbaru: (pekerjaanId) => ['admin', 'pekerjaan', id(pekerjaanId), 'terbaru'],
      perubahan: (pekerjaanId, params) => [
        'admin',
        'pekerjaan',
        id(pekerjaanId),
        'perubahan',
        bersihkan(params),
      ],
      log: (pekerjaanId) => ['admin', 'pekerjaan', id(pekerjaanId), 'log'],
    },
    antreanAnalisis: () => ['admin', 'analisis', 'antrean'],
    perkembanganData: (params) => ['admin', 'perkembangan-data', bersihkan(params)],
  },
});

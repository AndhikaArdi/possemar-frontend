// Menu sidebar Halaman Profil
// `badge` menunjuk jumlah belum dibaca yang ditampilkan di samping label.
export const MENU_PROFIL = Object.freeze([
  { kunci: 'profil', label: 'Profil', ke: '/profil' },
  { kunci: 'ulasan', label: 'Ulasan saya', ke: '/profil/ulasan' },
  { kunci: 'favorit', label: 'Favorit', ke: '/profil/favorit' },
  { kunci: 'lokasi', label: 'Lokasi tersimpan', ke: '/profil/lokasi' },
  { kunci: 'notifikasi', label: 'Notifikasi', ke: '/profil/notifikasi', badge: 'notifikasi' },
  { kunci: 'pesan', label: 'Pesan diterima', ke: '/profil/pesan', badge: 'pesan' },
  { kunci: 'akun', label: 'Akun & keamanan', ke: '/profil/akun' },
]);

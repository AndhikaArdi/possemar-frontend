// Angka batas isian; backend memakai angka yang sama. Panjang dihitung per karakter
// (emoji dihitung satu).
export const BATAS = Object.freeze({
  namaTampilan: { min: 2, maks: 50 },
  email: { maks: 254 },
  kataSandiUser: { min: 8, maks: 72 },
  teksCari: { maks: 100 },
  teksUlasan: { maks: 5000 },
  isiLaporanTempat: { maks: 500 },
  pesanLaporanSaran: { min: 10, maks: 2000 },
  namaAdmin: { min: 2, maks: 50 },
  kataSandiAdmin: { min: 10, maks: 72 },
  keteranganAlasan: { maks: 300 },
  catatanTarget: { maks: 200 },
  telepon: { maks: 30 },
  alamat: { maks: 300 },
  placeIdAtauTautan: { maks: 2048 },
  kataKunciJelajah: { maks: 100 },
  halBalasan: { min: 3, maks: 80 },
  judulBalasan: { min: 5, maks: 120 },
  isiBalasan: { min: 10, maks: 2000 },
});

export const BATAS_RATING = Object.freeze({ min: 1, maks: 5 });

// Angka statistik baru tampil bila dihitung dari minimal 5 ulasan ("Data kurang")
export const BATAS_MINIMAL_ULASAN = 5;

export const BATAS_BIAYA_USD = Object.freeze({ min: 0.5, maks: 20 });

// Update Analisis mengirim maks. 200 review per panggilan ke layanan ML (fitur_update_analisis.md 4)
export const UKURAN_BATCH_ANALISIS = 200;

export const BATAS_FOTO = Object.freeze({
  jumlahPerUlasan: 5,
  ukuranAsliByte: 10 * 1024 * 1024,
  // Dikecilkan di browser sebelum diunggah; backend menolak foto di atas ukuranKirimByte
  sisiMaksPx: 1280,
  kualitas: 0.75,
  ukuranKirimByte: 300 * 1024,
  jenis: ['image/jpeg', 'image/png', 'image/webp'],
});

// Per akun dalam 24 jam bergulir; Laporan & Saran per hari
export const BATAS_FREKUENSI = Object.freeze({
  ulasanBaru: 10,
  laporanUlasan: 20,
  laporanTempat: 10,
  laporanSaran: 5,
});

// Percobaan masuk dan daftar, dihitung backend per IP dan per email
export const BATAS_PERCOBAAN_MASUK = Object.freeze({ jumlah: 10, menit: 15 });

// Foto profil: dipotong persegi di browser lalu dikirim sebagai JPEG 512 px
export const BATAS_FOTO_PROFIL = Object.freeze({ sisiPx: 512, kualitas: 0.85, zoomMaks: 3 });

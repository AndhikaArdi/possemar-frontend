import { BATAS_PERCOBAAN_MASUK } from '@data/batas';
import { pesanGalat } from './notifikasi';

// Teks galat masuk, daftar, dan Google dipilih dari kode, bukan dari pesan server
export const TEKS_GALAT_AKUN = Object.freeze({
  KREDENSIAL_SALAH: 'Email atau kata sandi salah.',
  EMAIL_TERPAKAI: 'Email ini sudah dipakai akun lain. Silakan masuk, atau gunakan email lain.',
  EMAIL_TERDAFTAR_KATA_SANDI:
    'Email ini sudah terdaftar dengan kata sandi. Masuk dengan kata sandi, lalu hubungkan ' +
    'Google dari halaman profil.',
  TERLALU_SERING: `Terlalu banyak percobaan. Coba lagi dalam ${BATAS_PERCOBAAN_MASUK.menit} menit.`,
});

export const pesanGalatAkun = (galat) => TEKS_GALAT_AKUN[galat?.kode] ?? pesanGalat(galat);

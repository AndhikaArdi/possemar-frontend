import { LABEL_PERAN, PERAN } from '@data/menuAdmin';
import { jamWib } from './pekerjaan';

// Status baris Akun Admin (fitur_admin_akun.md 6.1): aktif / nonaktif / terkunci (+ keterangan)
export const statusAkun = (a, sekarang = Date.now()) => {
  if (!a.aktif) return { label: 'Nonaktif', warna: 'abu', ket: '' };
  if (a.terkunci_sampai && Date.parse(a.terkunci_sampai) > sekarang) {
    return { label: 'Terkunci', warna: 'kuning', ket: `sampai ${jamWib(a.terkunci_sampai)}` };
  }
  return {
    label: 'Aktif',
    warna: 'biru',
    ket: a.wajib_ganti_sandi ? 'belum ganti sandi sementara' : '',
  };
};

// Pilihan "Ubah peran": peran sekarang lalu "Ubah ke …" untuk dua peran lain
export const pilihanPeran = (peran) => [
  { nilai: peran, label: LABEL_PERAN[peran] },
  ...PERAN.filter((p) => p !== peran).map((p) => ({
    nilai: p,
    label: `Ubah ke ${LABEL_PERAN[p]}`,
  })),
];

// {superuser: n, admin: n, pemantau: n} akun aktif per peran
export const jumlahAktifPerPeran = (daftar) =>
  Object.fromEntries(PERAN.map((p) => [p, daftar.filter((a) => a.aktif && a.peran === p).length]));

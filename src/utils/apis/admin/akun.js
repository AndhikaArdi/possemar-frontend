import klien, { isi, ruas } from '../client';

export const masuk = (badan) => klien.post('/admin/masuk', badan).then(isi);

export const keluar = () => klien.post('/admin/keluar').then(isi);

export const saya = (opsi) => klien.get('/admin/saya', opsi).then(isi);

export const ubahSaya = (badan) => klien.patch('/admin/saya', badan).then(isi);

export const gantiKataSandi = (badan) => klien.post('/admin/saya/kata-sandi', badan).then(isi);

export const keluarSemua = () => klien.post('/admin/saya/keluar-semua').then(isi);

export const daftarAkun = (params, opsi) => klien.get('/admin/akun', { ...opsi, params }).then(isi);

export const tambahAkun = (badan) => klien.post('/admin/akun', badan).then(isi);

export const ubahAkun = (id, badan) => klien.patch(`/admin/akun/${ruas(id)}`, badan).then(isi);

export const aturUlangSandi = (id) =>
  klien.post(`/admin/akun/${ruas(id)}/atur-ulang-sandi`).then(isi);

export const log = (params, opsi) => klien.get('/admin/log', { ...opsi, params }).then(isi);

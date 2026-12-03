import klien, { isi, ruas } from './client';

export const daftar = (params, opsi) => klien.get('/notifikasi', { ...opsi, params }).then(isi);

export const jumlahBelumDibaca = (opsi) =>
  klien.get('/notifikasi/jumlah-belum-dibaca', opsi).then(isi);

export const tandaiDibaca = (id) => klien.post(`/notifikasi/${ruas(id)}/dibaca`).then(isi);

export const tandaiSemuaDibaca = () => klien.post('/notifikasi/dibaca-semua').then(isi);

export const pesan = (params, opsi) => klien.get('/pesan', { ...opsi, params }).then(isi);

export const detailPesan = (balasanId, opsi) =>
  klien.get(`/pesan/${ruas(balasanId)}`, opsi).then(isi);

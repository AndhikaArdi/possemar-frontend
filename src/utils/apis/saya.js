import klien, { isi, keFormData, ruas } from './client';

export const profil = (opsi) => klien.get('/saya', opsi).then(isi);

export const ubahProfil = (badan) => klien.patch('/saya', badan).then(isi);

export const hapusAkun = (badan) => klien.post('/saya/hapus', badan).then(isi);

export const unggahFotoProfil = (foto) =>
  klien.put('/saya/foto-profil', keFormData({ foto })).then(isi);

export const hapusFotoProfil = () => klien.delete('/saya/foto-profil').then(isi);

export const gantiKataSandi = (badan) => klien.post('/saya/kata-sandi', badan).then(isi);

export const hubungkanGoogle = (badan) => klien.post('/saya/google', badan).then(isi);

export const simpanLokasi = (badan) => klien.put('/saya/lokasi-tersimpan', badan).then(isi);

export const ulasan = (params, opsi) => klien.get('/saya/ulasan', { ...opsi, params }).then(isi);

export const favorit = (params, opsi) => klien.get('/saya/favorit', { ...opsi, params }).then(isi);

export const tambahFavorit = (kantorId) => klien.post(`/saya/favorit/${ruas(kantorId)}`).then(isi);

export const hapusFavorit = (kantorId) => klien.delete(`/saya/favorit/${ruas(kantorId)}`).then(isi);

import klien, { isi, ruas } from './client';

export const beranda = (opsi) => klien.get('/beranda', opsi).then(isi);

export const ranking = (aspek, params, opsi) =>
  klien.get(`/ranking/${ruas(aspek)}`, { ...opsi, params }).then(isi);

export const ulasanTerbaru = (params, opsi) =>
  klien.get('/ulasan/terbaru', { ...opsi, params }).then(isi);

export const ringkasanKantor = (opsi) => klien.get('/kantor-pos/ringkasan', opsi).then(isi);

export const kantor = (id, opsi) => klien.get(`/kantor-pos/${ruas(id)}`, opsi).then(isi);

export const ulasanKantor = (id, params, opsi) =>
  klien.get(`/kantor-pos/${ruas(id)}/ulasan`, { ...opsi, params }).then(isi);

export const kecamatan = (opsi) => klien.get('/kecamatan', opsi).then(isi);

export const statistikWilayah = (params, opsi) =>
  klien.get('/wilayah/statistik', { ...opsi, params }).then(isi);

export const letsReview = (params, opsi) =>
  klien.get('/lets-review', { ...opsi, params }).then(isi);

export const info = (opsi) => klien.get('/info', opsi).then(isi);

import klien, { isi, ruas } from '../client';

export const ulasan = (params, opsi) => klien.get('/admin/ulasan', { ...opsi, params }).then(isi);

export const detailUlasan = (id, opsi) => klien.get(`/admin/ulasan/${ruas(id)}`, opsi).then(isi);

// badan: {alasan, keterangan?} (kode KA9)
export const sembunyikan = (id, badan) =>
  klien.post(`/admin/ulasan/${ruas(id)}/sembunyikan`, badan).then(isi);

export const munculkan = (id) => klien.post(`/admin/ulasan/${ruas(id)}/munculkan`).then(isi);

// badan: {alasan?, keterangan?}
export const tetapSembunyikan = (id, badan) =>
  klien.post(`/admin/ulasan/${ruas(id)}/tetap-sembunyikan`, badan).then(isi);

export const ulasanDisembunyikan = (params, opsi) =>
  klien.get('/admin/ulasan-disembunyikan', { ...opsi, params }).then(isi);

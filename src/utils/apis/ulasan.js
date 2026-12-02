import klien, { isi, keFormData, ruas } from './client';

export const kirim = (kantorId, isian) =>
  klien.post(`/kantor-pos/${ruas(kantorId)}/ulasan`, keFormData(isian)).then(isi);

// isian: {rating, teks, foto: File[], foto_hapus: id[]} → multipart
export const ubah = (id, isian) => klien.patch(`/ulasan/${ruas(id)}`, keFormData(isian)).then(isi);

export const hapus = (id) => klien.delete(`/ulasan/${ruas(id)}`).then(isi);

export const tandaiMembantu = (id) => klien.post(`/ulasan/${ruas(id)}/membantu`).then(isi);

export const batalMembantu = (id) => klien.delete(`/ulasan/${ruas(id)}/membantu`).then(isi);

// badan: {alasan} (kode di data/laporan.js)
export const laporkan = (id, badan) => klien.post(`/ulasan/${ruas(id)}/laporan`, badan).then(isi);

// badan: {jenis, isi?}
export const laporkanTempat = (kantorId, badan) =>
  klien.post(`/kantor-pos/${ruas(kantorId)}/laporan`, badan).then(isi);

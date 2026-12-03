import klien, { headerIdempoten, isi, ruas } from '../client';

export const dataKantor = (params, opsi) =>
  klien.get('/admin/data-kantor-pos', { ...opsi, params }).then(isi);

export const ubahKantor = (id, badan) =>
  klien.patch(`/admin/data-kantor-pos/${ruas(id)}`, badan).then(isi);

export const sembunyikanKantor = (id, badan) =>
  klien.post(`/admin/data-kantor-pos/${ruas(id)}/sembunyikan`, badan).then(isi);

export const munculkanKantor = (id) =>
  klien.post(`/admin/data-kantor-pos/${ruas(id)}/munculkan`).then(isi);

export const ubahTarget = (kantorId, badan) =>
  klien.patch(`/admin/target/${ruas(kantorId)}`, badan).then(isi);

// badan: {place_id} atau {tautan}; kunci: Idempotency-Key (IK)
export const tambahKantor = (badan, kunci) =>
  klien.post('/admin/tambah-kantor', badan, headerIdempoten(kunci)).then(isi);

export const pratinjauTambah = (pekerjaanId, opsi) =>
  klien.get(`/admin/tambah-kantor/${ruas(pekerjaanId)}/pratinjau`, opsi).then(isi);

// badan: {kecamatan_id}
export const simpanTambah = (pekerjaanId, badan) =>
  klien.post(`/admin/tambah-kantor/${ruas(pekerjaanId)}/simpan`, badan).then(isi);

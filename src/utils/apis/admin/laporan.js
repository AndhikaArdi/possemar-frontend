import klien, { headerIdempoten, isi, ruas } from '../client';

export const laporanUlasan = (params, opsi) =>
  klien.get('/admin/laporan-ulasan', { ...opsi, params }).then(isi);

export const detailLaporanUlasan = (reviewId, opsi) =>
  klien.get(`/admin/laporan-ulasan/${ruas(reviewId)}`, opsi).then(isi);

export const tinjauLaporanUlasan = (reviewId) =>
  klien.post(`/admin/laporan-ulasan/${ruas(reviewId)}/ditinjau`).then(isi);

export const laporanTempat = (params, opsi) =>
  klien.get('/admin/laporan-tempat', { ...opsi, params }).then(isi);

export const tinjauLaporanTempat = (id) =>
  klien.post(`/admin/laporan-tempat/${ruas(id)}/ditinjau`).then(isi);

export const laporanSaran = (params, opsi) =>
  klien.get('/admin/laporan-saran', { ...opsi, params }).then(isi);

export const detailLaporanSaran = (id, opsi) =>
  klien.get(`/admin/laporan-saran/${ruas(id)}`, opsi).then(isi);

// badan: {judul, isi}; kunci: Idempotency-Key (IK)
export const balas = (id, badan, kunci) =>
  klien.post(`/admin/laporan-saran/${ruas(id)}/balasan`, badan, headerIdempoten(kunci)).then(isi);

export const balasanLaporan = (params, opsi) =>
  klien.get('/admin/balasan-laporan', { ...opsi, params }).then(isi);

import klien, { headerIdempoten, isi, ruas } from '../client';

// badan: {batas_biaya_usd?, tetap_jalankan?}; kunci: Idempotency-Key (IK)
export const perbaruiData = (badan, kunci) =>
  klien.post('/admin/perbarui-data', badan, headerIdempoten(kunci)).then(isi);

// Data kartu "Sebelum mulai" (A-71): target aktif, run terakhir, jeda 24 jam, perkiraan biaya,
// run otomatis berikutnya
export const persiapanPerbarui = (opsi) =>
  klien.get('/admin/perbarui-data/persiapan', opsi).then(isi);

export const setujuiTempat = (pekerjaanId, kantorId) =>
  klien
    .post(`/admin/perbarui-data/${ruas(pekerjaanId)}/tempat/${ruas(kantorId)}/setujui`)
    .then(isi);

// badan: {mode?: 'biasa' | 'versi_lama'}; kunci: Idempotency-Key (IK)
export const jalankanAnalisis = (badan, kunci) =>
  klien.post('/admin/jalankan-analisis', badan, headerIdempoten(kunci)).then(isi);

export const aktif = (opsi) => klien.get('/admin/pekerjaan/aktif', opsi).then(isi);

export const daftar = (params, opsi) =>
  klien.get('/admin/pekerjaan', { ...opsi, params }).then(isi);

export const detail = (id, opsi) => klien.get(`/admin/pekerjaan/${ruas(id)}`, opsi).then(isi);

// badan: {paksa?: true}
export const batalkan = (id, badan) =>
  klien.post(`/admin/pekerjaan/${ruas(id)}/batal`, badan).then(isi);

export const tempat = (id, params, opsi) =>
  klien.get(`/admin/pekerjaan/${ruas(id)}/tempat`, { ...opsi, params }).then(isi);

export const batch = (id, opsi) => klien.get(`/admin/pekerjaan/${ruas(id)}/batch`, opsi).then(isi);

export const terbaru = (id, opsi) =>
  klien.get(`/admin/pekerjaan/${ruas(id)}/terbaru`, opsi).then(isi);

export const perubahan = (id, params, opsi) =>
  klien.get(`/admin/pekerjaan/${ruas(id)}/perubahan`, { ...opsi, params }).then(isi);

export const log = (id, opsi) => klien.get(`/admin/pekerjaan/${ruas(id)}/log`, opsi).then(isi);

export const antreanAnalisis = (opsi) => klien.get('/admin/analisis/antrean', opsi).then(isi);

export const perkembanganData = (params, opsi) =>
  klien.get('/admin/perkembangan-data', { ...opsi, params }).then(isi);

export const hitungUlangStatistik = () => klien.post('/admin/statistik/hitung-ulang').then(isi);

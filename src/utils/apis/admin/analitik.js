import klien, { isi, ruas } from '../client';

export const ringkasan = (params, opsi) =>
  klien.get('/admin/ringkasan', { ...opsi, params }).then(isi);

export const statusRingkasan = (opsi) => klien.get('/admin/ringkasan/status', opsi).then(isi);

export const wilayah = (params, opsi) => klien.get('/admin/wilayah', { ...opsi, params }).then(isi);

export const detailWilayah = (id, params, opsi) =>
  klien.get(`/admin/wilayah/${ruas(id)}`, { ...opsi, params }).then(isi);

export const aspek = (kode, params, opsi) =>
  klien.get(`/admin/aspek/${ruas(kode)}`, { ...opsi, params }).then(isi);

export const kantor = (params, opsi) =>
  klien.get('/admin/kantor-pos', { ...opsi, params }).then(isi);

export const analisisKantor = (id, params, opsi) =>
  klien.get(`/admin/kantor-pos/${ruas(id)}/analisis`, { ...opsi, params }).then(isi);

export const riwayatKantor = (id, params, opsi) =>
  klien.get(`/admin/kantor-pos/${ruas(id)}/riwayat`, { ...opsi, params }).then(isi);

export const eksporData = (params, opsi) =>
  klien.get('/admin/ekspor/data', { ...opsi, params }).then(isi);

// Nama berkas dari header Content-Disposition: attachment; filename="…"
export const namaDariHeader = (nilai) => {
  const cocok = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(nilai ?? '');
  return cocok ? decodeURIComponent(cocok[1]) : null;
};

export const unduhExcel = async (params) => {
  const respons = await klien.get('/admin/ekspor/excel', { params, responseType: 'blob' });
  return {
    berkas: respons.data,
    // null bila header tidak terbaca; pemanggil memakai nama cadangan (helpers/ekspor.js)
    nama: namaDariHeader(respons.headers?.['content-disposition']),
  };
};

import { cariKecamatanKode } from '@data/kecamatan';
import { HARI_TAMPIL } from '@helpers/statusBuka';
import { BATAS_SEMARANG } from '@helpers/warnaPeta';

// Aturan halaman Kantor Pos & Target (fitur_admin_kantor_pos.md 2, 6). A-60 mengirim semua baris
// sekaligus, jadi saringan dan cari dilakukan di layar (bentuk_respons_admin.md 9 no. 9).

export const SARING_DATA_KANTOR = Object.freeze([
  { nilai: 'tanpa_kecamatan', label: 'Tanpa kecamatan', cocok: (b) => b.kecamatan_id === null },
  { nilai: 'jam_gagal', label: 'Jam gagal diparse', cocok: (b) => !b.jam_terbaca },
  { nilai: 'ada_laporan', label: 'Ada laporan', cocok: (b) => b.laporan_30_hari > 0 },
  { nilai: 'target_nonaktif', label: 'Target nonaktif', cocok: (b) => !b.target?.aktif },
  { nilai: 'disembunyikan', label: 'Disembunyikan', cocok: (b) => b.disembunyikan !== null },
  {
    nilai: 'tidak_ditemukan',
    label: 'Tidak ditemukan di run terakhir',
    cocok: (b) => b.hasil_scrape_terakhir === 'tidak_ditemukan',
  },
]);

const angkaUrl = (cari, kunci) =>
  /^\d+$/.test(cari.get(kunci) ?? '') ? Number(cari.get(kunci)) : null;

// URL: q (cari nama/Place ID), filter (satu saringan), ubah (id kantor di panel), laporan (id
// laporan data tempat yang ditandai ditinjau setelah simpan; dari Moderasi)
export const bacaParamDataKantor = (cari) => ({
  q: (cari.get('q') ?? '').trim(),
  filter: SARING_DATA_KANTOR.some((s) => s.nilai === cari.get('filter'))
    ? cari.get('filter')
    : null,
  ubah: angkaUrl(cari, 'ubah'),
  laporan: angkaUrl(cari, 'laporan'),
  // Dialog Tambah kantor pos: "baru" = isi Place ID; angka = id pekerjaan tambah_kantor
  tambah: cari.get('tambah') === 'baru' ? 'baru' : angkaUrl(cari, 'tambah'),
});

export const cocokCariKantor = (b, q) => {
  if (!q) return true;
  const kecil = q.toLowerCase();
  return (
    b.nama.toLowerCase().includes(kecil) || (b.target?.place_id ?? '').toLowerCase().includes(kecil)
  );
};

// ---- Jam operasional (form: semua rentang per hari, maks. 3; tampil 08.00, simpan 08:00) ----

export const MAKS_RENTANG = 3;

const LABEL_HARI = Object.freeze({
  senin: 'Senin',
  selasa: 'Selasa',
  rabu: 'Rabu',
  kamis: 'Kamis',
  jumat: 'Jumat',
  sabtu: 'Sabtu',
  minggu: 'Minggu',
});
export const HARI_FORM = HARI_TAMPIL.map((kunci) => ({ kunci, label: LABEL_HARI[kunci] }));

const keTampil = (jam) => jam.replace(':', '.');
// Tiap rentang punya id sendiri (kunci daftar di form), tidak ikut disimpan
let urutRentang = 0;
export const rentangBaru = (buka = '', tutup = '') => {
  urutRentang += 1;
  return { id: urutRentang, buka, tutup };
};

// jam_operasional (atau null) → state form {senin: {tutup, rentang: [{id, buka, tutup}]}}
export const formDariJam = (jam) =>
  Object.fromEntries(
    HARI_TAMPIL.map((h) => {
      const isi = jam?.[h];
      if (!jam) return [h, { tutup: false, rentang: [rentangBaru()] }];
      if (!isi?.length) return [h, { tutup: true, rentang: [] }];
      return [
        h,
        { tutup: false, rentang: isi.map(([a, b]) => rentangBaru(keTampil(a), keTampil(b))) },
      ];
    }),
  );

export const tambahRentang = (hari) =>
  hari.rentang.length >= MAKS_RENTANG
    ? hari
    : { ...hari, rentang: [...hari.rentang, rentangBaru()] };

// "8.00" / "08:00" → menit; null bila salah format (00.00–24.00)
const keMenit = (teks) => {
  const m = /^(\d{1,2})[.:](\d{2})$/.exec(teks.trim());
  if (!m) return null;
  const jam = Number(m[1]);
  const menit = Number(m[2]);
  if (menit > 59 || jam > 24 || (jam === 24 && menit > 0)) return null;
  return jam * 60 + menit;
};
const keSimpan = (menit) =>
  `${String(Math.floor(menit / 60)).padStart(2, '0')}:${String(menit % 60).padStart(2, '0')}`;

// Hasil: {jam, galat}. galat = {kunciHari: pesan}; jam = objek simpan bila tanpa galat
export const jamDariForm = (form) => {
  const galat = {};
  const jam = {};
  HARI_FORM.forEach(({ kunci, label }) => {
    const h = form[kunci];
    if (h.tutup) {
      jam[kunci] = [];
      return;
    }
    if (!h.rentang.length) {
      galat[kunci] = `${label}: isi jam atau centang Tutup.`;
      return;
    }
    const menit = h.rentang.map((r) => [keMenit(r.buka), keMenit(r.tutup)]);
    if (menit.some(([a, b]) => a === null || b === null)) {
      galat[kunci] = `${label}: tulis jam seperti 08.00.`;
      return;
    }
    if (menit.some(([a, b]) => a >= b)) {
      galat[kunci] = `${label}: jam tutup harus setelah jam buka.`;
      return;
    }
    const urut = [...menit].sort((x, y) => x[0] - y[0]);
    if (urut.some(([a], i) => i > 0 && a < urut[i - 1][1])) {
      galat[kunci] = `${label}: rentang jam tidak boleh bertumpuk.`;
      return;
    }
    jam[kunci] = urut.map(([a, b]) => [keSimpan(a), keSimpan(b)]);
  });
  return Object.keys(galat).length ? { jam: null, galat } : { jam, galat };
};

// Teks asli Google dalam satu baris: "Senin 08.00–15.00 · … · Minggu Tutup"
export const ringkasTeksJam = (teks) => (teks ?? []).map((t) => `${t.hari} ${t.jam}`).join(' · ');

// ---- Titik lokasi ----

const dalamCincin = ([x, y], cincin) => {
  let dalam = false;
  for (let i = 0, j = cincin.length - 1; i < cincin.length; j = i, i += 1) {
    const [xi, yi] = cincin[i];
    const [xj, yj] = cincin[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dalam = !dalam;
  }
  return dalam;
};

const dalamPoligon = (titik, poligon) =>
  dalamCincin(titik, poligon[0]) && !poligon.slice(1).some((lubang) => dalamCincin(titik, lubang));

// Kecamatan (dari src/data/kecamatan.js) yang memuat titik, atau null; geojson = batas kecamatan
export const kecamatanDariTitik = (geojson, lat, lng) => {
  if (!geojson || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const titik = [lng, lat];
  const fitur = geojson.features.find(({ geometry: g }) =>
    g.type === 'Polygon'
      ? dalamPoligon(titik, g.coordinates)
      : g.coordinates.some((p) => dalamPoligon(titik, p)),
  );
  return fitur ? cariKecamatanKode(fitur.properties.kode) : null;
};

// Di dalam Kota Semarang: di salah satu kecamatan; sebelum batas dimuat, kotak batas kota
export const dalamSemarang = (geojson, lat, lng) => {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (geojson) return kecamatanDariTitik(geojson, lat, lng) !== null;
  const [[s, b], [u, t]] = BATAS_SEMARANG;
  return lat >= s && lat <= u && lng >= b && lng <= t;
};

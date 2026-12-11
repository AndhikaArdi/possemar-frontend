import { CONTOH_BAWAAN, CONTOH_MAKS, KECAMATAN_BEBERAPA, BAGIAN_PDF } from '@data/ekspor';
import { cariAspekAdmin, labelPendekAspek } from '@data/aspek';
import { cariKecamatan } from '@data/kecamatan';
import { FILTER_BAWAAN, PERIODE, SUMBER } from '@data/periode';
import { angka } from './format';

const KUNCI_BAGIAN = BAGIAN_PDF.map((b) => b.kunci);
const CAKUPAN_API = ['kota', 'kecamatan', 'kantor_pos', 'aspek'];

// ---- Dialog → parameter A-28/A-29 ----

// form: {cakupan, kecamatan, beberapa: id[], kantor, aspek, periode, sumber, pdf, excel, bagian: Set, contoh}
export const periksaFormEkspor = (form) => {
  const galat = {};
  if (form.cakupan === 'kecamatan' && !form.kecamatan) galat.kecamatan = 'Pilih kecamatan.';
  if (form.cakupan === 'beberapa') {
    const n = form.beberapa.length;
    if (n < KECAMATAN_BEBERAPA.min || n > KECAMATAN_BEBERAPA.maks) {
      galat.beberapa = `Pilih ${KECAMATAN_BEBERAPA.min}–${KECAMATAN_BEBERAPA.maks} kecamatan.`;
    }
  }
  if (form.cakupan === 'kantor_pos' && !form.kantor) galat.kantor = 'Pilih kantor pos.';
  if (form.cakupan === 'aspek' && !form.aspek) galat.aspek = 'Pilih aspek.';
  if (!form.pdf && !form.excel) galat.format = 'Pilih minimal satu format.';
  if (form.pdf && form.bagian.size === 0) galat.bagian = 'Pilih minimal satu bagian PDF.';
  return galat;
};

export const paramEkspor = (form) => {
  const id = {
    kota: null,
    kecamatan: form.kecamatan,
    beberapa: [...form.beberapa].sort((a, b) => a - b).join(','),
    kantor_pos: form.kantor,
    aspek: form.aspek,
  }[form.cakupan];
  return {
    cakupan: form.cakupan === 'beberapa' ? 'kecamatan' : form.cakupan,
    ...(id !== null && id !== undefined && id !== '' ? { id: String(id) } : {}),
    periode: form.periode,
    sumber: form.sumber,
  };
};

// Alamat halaman cetak (tab baru). bagian: kunci terurut menurut BAGIAN_PDF.
export const alamatCetak = (params, bagian, contoh) => {
  const q = new URLSearchParams(params);
  q.set('contoh', String(bagian.has('contoh') ? contoh : 0));
  q.set('bagian', KUNCI_BAGIAN.filter((k) => bagian.has(k)).join(','));
  return `/dashboard-admin/cetak?${q.toString()}`;
};

// URL tab baru untuk hash router: halaman yang sama + #alamat
export const urlTabBaru = (alamat) =>
  `${window.location.pathname}${window.location.search}#${alamat}`;

const sahDari = (daftar, nilai, bawaan) => (daftar.some((d) => d.nilai === nilai) ? nilai : bawaan);

// Halaman cetak: parameter A-28 + bagian yang dicetak. null bila cakupan tidak dikenal.
export const bacaParamCetak = (cari) => {
  const cakupan = cari.get('cakupan') ?? 'kota';
  if (!CAKUPAN_API.includes(cakupan)) return null;
  const contoh = Number(cari.get('contoh') ?? CONTOH_BAWAAN);
  const daftar = (cari.get('bagian') ?? KUNCI_BAGIAN.join(',')).split(',');
  const id = cari.get('id');
  return {
    params: {
      cakupan,
      ...(id ? { id } : {}),
      periode: sahDari(PERIODE, cari.get('periode'), FILTER_BAWAAN.periode),
      sumber: sahDari(SUMBER, cari.get('sumber'), FILTER_BAWAAN.sumber),
      contoh: Number.isInteger(contoh) ? Math.min(CONTOH_MAKS, Math.max(0, contoh)) : CONTOH_BAWAAN,
    },
    bagian: new Set(KUNCI_BAGIAN.filter((k) => daftar.includes(k))),
  };
};

// ---- Nama berkas (fitur_admin_ekspor.md 5) ----

const PERIODE_BERKAS = { '30h': '30-hari', '90h': '90-hari', '12b': '12-bulan', semua: 'semua' };
const strip = (teks) => teks.trim().replace(/\s+/g, '-');

// Cadangan bila header Content-Disposition tidak terbaca. Biasanya nama dari server.
// tanggal: Date (tanggal WIB dipakai)
export const namaBerkasEkspor = (
  { cakupan, id, periode },
  { namaKantor, tanggal = new Date() } = {},
) => {
  let bagian = 'Kota-Semarang';
  if (cakupan === 'kecamatan') {
    const ids = String(id ?? '').split(',');
    bagian =
      ids.length > 1
        ? `${ids.length}-kecamatan`
        : strip(cariKecamatan(ids[0])?.nama ?? 'kecamatan');
  }
  if (cakupan === 'kantor_pos') bagian = strip(namaKantor ?? 'kantor-pos');
  if (cakupan === 'aspek') bagian = `aspek-${id}`;
  if (cakupan === 'ulasan') bagian = 'Ulasan';
  const wib = new Date(tanggal.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  return `PosSemar_${bagian}_${PERIODE_BERKAS[periode] ?? 'semua'}_${wib}`;
};

// Simpan Blob sebagai unduhan
export const simpanBerkas = (berkas, nama) => {
  const url = URL.createObjectURL(berkas);
  const a = document.createElement('a');
  a.href = url;
  a.download = nama;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// ---- Ringkasan eksekutif (3 no. 2): kalimat dari template ----

const PEMBANDING = {
  '12b': '12 bulan sebelumnya',
  '90h': '90 hari sebelumnya',
  '30h': '30 hari sebelumnya',
};

const lokasiRingkasan = (info) => {
  if (info.cakupan === 'kecamatan') {
    const ids = String(info.id ?? '').split(',');
    return ids.length > 1
      ? `${ids.length} kecamatan terpilih`
      : `Kec. ${cariKecamatan(ids[0])?.nama ?? ''}`;
  }
  if (info.cakupan === 'kantor_pos') return info.label_cakupan;
  return 'Kota Semarang';
};

const arahPoin = (p) => `${p < 0 ? 'turun' : 'naik'} ${angka(Math.abs(p))} poin`;

// data: respons A-28. Hasil: kalimat[] (kosong bila belum ada skor).
export const kalimatRingkasan = ({ info, aspek, wilayah }) => {
  const berskor = aspek.filter((a) => a.skor !== null && a.skor !== undefined);
  if (berskor.length === 0) return [];
  const pembanding = PEMBANDING[info.filter.periode] ?? null;
  const lokasi = lokasiRingkasan(info);
  const sasaran =
    info.cakupan === 'aspek'
      ? (berskor.find((a) => a.aspek === info.id) ?? null)
      : [...berskor].sort((a, b) => a.skor - b.skor || a.aspek.localeCompare(b.aspek))[0];
  const hasil = [];
  if (sasaran) {
    const label = (cariAspekAdmin(sasaran.aspek)?.label ?? sasaran.aspek).toLowerCase();
    let k = `Skor ${label} di ${lokasi} ${angka(sasaran.skor)}`;
    if (pembanding && sasaran.perubahan)
      k += `, ${arahPoin(sasaran.perubahan)} dibanding ${pembanding}`;
    const kota = wilayah?.banding_kota?.find((b) => b.aspek === sasaran.aspek)?.skor_kota;
    if (kota !== null && kota !== undefined && sasaran.skor < kota) {
      k += `${pembanding && sasaran.perubahan ? ' dan' : ','} ${angka(kota - sasaran.skor)} poin di bawah rata-rata kota`;
    }
    hasil.push(`${k}.`);
  }
  if (pembanding) {
    const berubah = berskor
      .filter((a) => a.perubahan && a !== sasaran)
      .sort((a, b) => Math.abs(b.perubahan) - Math.abs(a.perubahan))[0];
    if (berubah) {
      hasil.push(
        `Perubahan terbesar lainnya: ${labelPendekAspek(berubah.aspek).toLowerCase()} ${arahPoin(berubah.perubahan)}.`,
      );
    }
  }
  if (berskor.length >= 6) {
    const urut = [...berskor].sort((a, b) => b.skor - a.skor || a.aspek.localeCompare(b.aspek));
    const nama = (d) => d.map((a) => labelPendekAspek(a.aspek).toLowerCase()).join(', ');
    hasil.push(
      `Tiga aspek terbaik: ${nama(urut.slice(0, 3))}. Tiga terburuk: ${nama(urut.slice(-3).reverse())}.`,
    );
  }
  return hasil;
};

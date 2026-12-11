import { ASPEK, ASPEK_LAINNYA, LABEL_SENTIMEN, labelPendekAspek } from '@data/aspek';
import { cariKecamatan } from '@data/kecamatan';

// Aturan filter Jelajah Ulasan (fitur_admin_jelajah_ulasan.md 2; A-40, tabel C). Semua filter di
// URL; `periode` dan `sumber` = filter global di bilah atas. `buka` = ulasan yang terbuka di panel.

// 11 kode: 10 aspek + `lainnya` (A-40 menerima semuanya)
const KODE_ASPEK = [...ASPEK, ASPEK_LAINNYA].map((a) => a.kode);

export const SENTIMEN = Object.freeze(['negative', 'neutral', 'positive']);

export const STATUS_TAMPIL = Object.freeze([
  { nilai: 'tampil', label: 'Tampil' },
  { nilai: 'disembunyikan', label: 'Disembunyikan admin' },
  { nilai: 'hilang', label: 'Hilang dari Google' },
]);

export const STATUS_ANALISIS = Object.freeze([
  { nilai: 'selesai', label: 'Sudah dianalisis' },
  { nilai: 'belum', label: 'Belum dianalisis' },
  { nilai: 'gagal', label: 'Analisis gagal' },
  { nilai: 'tanpa_aspek', label: 'Tanpa aspek (tidak informatif)' },
]);

export const URUT_ULASAN = Object.freeze([
  { nilai: 'terbaru', label: 'Terbaru' },
  { nilai: 'terlama', label: 'Terlama' },
  { nilai: 'bintang_terendah', label: 'Bintang terendah' },
]);

export const BAWAAN_JELAJAH = Object.freeze({ tampil: 'tampil', urut: 'terbaru' });

// Label status tampil di baris dan panel (warna Lencana)
export const LENCANA_TAMPIL = Object.freeze({
  tampil: { label: 'Tampil', warna: 'biru' },
  disembunyikan: { label: 'Disembunyikan', warna: 'gelap' },
  hilang: { label: 'Hilang dari Google', warna: 'abu' },
});

export const LABEL_SUMBER_ULASAN = Object.freeze({ google_maps: 'Google', web: 'Web' });

// Aksi log_admin yang muncul di riwayat moderasi satu ulasan
export const LABEL_AKSI_MODERASI = Object.freeze({
  sembunyikan_ulasan: 'Disembunyikan',
  munculkan_ulasan: 'Dimunculkan kembali',
  tetap_sembunyikan_ulasan: 'Tetap disembunyikan',
  tandai_laporan_ditinjau: 'Laporan ditandai ditinjau',
});

const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

const daftarAngka = (teks, sah) =>
  [
    ...new Set(
      (teks ?? '')
        .split(',')
        .map(Number)
        .filter((n) => Number.isInteger(n) && sah(n)),
    ),
  ].sort((a, b) => a - b);

const salahSatu = (nilai, daftar, bawaan = null) => (daftar.includes(nilai) ? nilai : bawaan);

export const bacaParamJelajah = (cari) => {
  const tanggal = (k) => (POLA_TANGGAL.test(cari.get(k) ?? '') ? cari.get(k) : null);
  const angka = (k) => (/^\d+$/.test(cari.get(k) ?? '') ? Number(cari.get(k)) : null);
  return {
    q: (cari.get('q') ?? '').trim(),
    kantor: daftarAngka(cari.get('kantor'), (n) => n > 0),
    kecamatan: daftarAngka(cari.get('kecamatan'), (n) => Boolean(cariKecamatan(n))),
    aspek: salahSatu(cari.get('aspek'), KODE_ASPEK),
    sentimen: salahSatu(cari.get('sentimen'), SENTIMEN),
    bintang: daftarAngka(cari.get('bintang'), (n) => n >= 1 && n <= 5),
    dari: tanggal('dari'),
    sampai: tanggal('sampai'),
    analisis: salahSatu(
      cari.get('analisis'),
      STATUS_ANALISIS.map((s) => s.nilai),
    ),
    tampil: salahSatu(
      cari.get('tampil'),
      STATUS_TAMPIL.map((s) => s.nilai),
      BAWAAN_JELAJAH.tampil,
    ),
    pekerjaan: angka('pekerjaan'),
    urut: salahSatu(
      cari.get('urut'),
      URUT_ULASAN.map((s) => s.nilai),
      BAWAAN_JELAJAH.urut,
    ),
    buka: angka('buka'),
  };
};

const koma = (daftar) => (daftar.length ? daftar.join(',') : undefined);

// Parameter A-40 (tanpa `sebelum`); nilai kosong tidak dikirim
export const paramApiJelajah = (p, { periode, sumber }) => ({
  periode,
  sumber,
  q: p.q || undefined,
  kantor: koma(p.kantor),
  kecamatan: koma(p.kecamatan),
  aspek: p.aspek ?? undefined,
  sentimen: p.sentimen ?? undefined,
  bintang: koma(p.bintang),
  dari: p.dari ?? undefined,
  sampai: p.sampai ?? undefined,
  analisis: p.analisis ?? undefined,
  tampil: p.tampil,
  pekerjaan: p.pekerjaan ?? undefined,
  urut: p.urut,
});

// Perubahan URL untuk beberapa kunci; daftar ditulis berkoma; null/kosong/bawaan dihapus
export const tulisParamJelajah = (lama, perubahan) => {
  const baru = new URLSearchParams(lama);
  Object.entries(perubahan).forEach(([kunci, nilai]) => {
    const teks = Array.isArray(nilai) ? nilai.join(',') : nilai;
    if (teks === null || teks === undefined || teks === '' || teks === BAWAAN_JELAJAH[kunci]) {
      baru.delete(kunci);
    } else baru.set(kunci, String(teks));
  });
  return baru;
};

const tanpa = (daftar, x) => daftar.filter((y) => y !== x);

// Chip "Filter aktif" (kanvas): satu chip per nilai; `hapus` = perubahan URL saat chip dihapus.
// namaKantor(id) → nama atau null. Periode dan Sumber ada di bilah atas, bukan chip.
export const chipFilterJelajah = (p, namaKantor) => [
  ...(p.q ? [{ kunci: 'q', label: `Kata kunci: "${p.q}"`, hapus: { q: null } }] : []),
  ...p.kecamatan.map((id) => ({
    kunci: `kecamatan-${id}`,
    label: `Kec. ${cariKecamatan(id)?.nama ?? id}`,
    hapus: { kecamatan: tanpa(p.kecamatan, id) },
  })),
  ...p.kantor.map((id) => ({
    kunci: `kantor-${id}`,
    label: namaKantor(id) ?? `Kantor pos #${id}`,
    hapus: { kantor: tanpa(p.kantor, id) },
  })),
  ...(p.aspek
    ? [{ kunci: 'aspek', label: `Aspek: ${labelPendekAspek(p.aspek)}`, hapus: { aspek: null } }]
    : []),
  ...(p.sentimen
    ? [
        {
          kunci: 'sentimen',
          label: `Sentimen: ${LABEL_SENTIMEN[p.sentimen]}`,
          hapus: { sentimen: null },
        },
      ]
    : []),
  ...p.bintang.map((b) => ({
    kunci: `bintang-${b}`,
    label: `${b}★`,
    hapus: { bintang: tanpa(p.bintang, b) },
  })),
  ...(p.dari ? [{ kunci: 'dari', label: `Dari ${p.dari}`, hapus: { dari: null } }] : []),
  ...(p.sampai ? [{ kunci: 'sampai', label: `Sampai ${p.sampai}`, hapus: { sampai: null } }] : []),
  ...(p.analisis
    ? [
        {
          kunci: 'analisis',
          label: STATUS_ANALISIS.find((s) => s.nilai === p.analisis).label,
          hapus: { analisis: null },
        },
      ]
    : []),
  ...(p.tampil !== BAWAAN_JELAJAH.tampil
    ? [
        {
          kunci: 'tampil',
          label: `Status: ${STATUS_TAMPIL.find((s) => s.nilai === p.tampil).label.toLowerCase()}`,
          hapus: { tampil: null },
        },
      ]
    : []),
  ...(p.pekerjaan
    ? [{ kunci: 'pekerjaan', label: `Run #${p.pekerjaan}`, hapus: { pekerjaan: null } }]
    : []),
];

// "Hapus semua": semua filter halaman ini; Periode/Sumber (bilah atas) dan urut tetap
export const HAPUS_SEMUA_JELAJAH = Object.freeze({
  q: null,
  kantor: null,
  kecamatan: null,
  aspek: null,
  sentimen: null,
  bintang: null,
  dari: null,
  sampai: null,
  analisis: null,
  tampil: null,
  pekerjaan: null,
  buka: null,
});

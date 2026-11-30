const NAMA = [
  'Banyumanik',
  'Candisari',
  'Gajahmungkur',
  'Gayamsari',
  'Genuk',
  'Gunungpati',
  'Mijen',
  'Ngaliyan',
  'Pedurungan',
  'Semarang Barat',
  'Semarang Selatan',
  'Semarang Tengah',
  'Semarang Timur',
  'Semarang Utara',
  'Tembalang',
  'Tugu',
];

export const KECAMATAN = Object.freeze(
  NAMA.map((nama, i) =>
    Object.freeze({ id: i + 1, kode: `smg-${String(i + 1).padStart(2, '0')}`, nama }),
  ),
);

const PER_ID = new Map(KECAMATAN.map((k) => [k.id, k]));
const PER_KODE = new Map(KECAMATAN.map((k) => [k.kode, k]));

export const cariKecamatan = (id) => PER_ID.get(Number(id)) ?? null;

export const cariKecamatanKode = (kode) => PER_KODE.get(kode) ?? null;

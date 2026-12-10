import { FILTER_BAWAAN } from '@data/periode';

// Query string berisi filter global (periode, sumber; nilai bawaan tidak ditulis) + parameter lain.
// cariDenganFilter({periode: '30h', sumber: 'semua'}, {sentimen: 'negative'}) → "?periode=30h&sentimen=negative"
export const cariDenganFilter = (filter, tambahan = {}) => {
  const hasil = new URLSearchParams();
  for (const kunci of ['periode', 'sumber']) {
    if (filter?.[kunci] && filter[kunci] !== FILTER_BAWAAN[kunci]) hasil.set(kunci, filter[kunci]);
  }
  for (const [kunci, nilai] of Object.entries(tambahan)) {
    if (nilai !== null && nilai !== undefined && nilai !== '') hasil.set(kunci, String(nilai));
  }
  const teks = hasil.toString();
  return teks ? `?${teks}` : '';
};

// Jelajah Ulasan berfilter (fitur_admin_jelajah_ulasan.md 3: semua filter di URL, nama = parameter A-40)
export const alamatJelajah = (filter, tambahan) =>
  `/dashboard-admin/ulasan${cariDenganFilter(filter, tambahan)}`;

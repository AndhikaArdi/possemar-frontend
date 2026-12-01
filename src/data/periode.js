export const PERIODE = Object.freeze([
  { nilai: '12b', label: '12 bulan terakhir' },
  { nilai: '90h', label: '90 hari terakhir' },
  { nilai: '30h', label: '30 hari terakhir' },
  { nilai: 'semua', label: 'Semua waktu' },
]);

export const SUMBER = Object.freeze([
  { nilai: 'semua', label: 'Semua' },
  { nilai: 'google', label: 'Google' },
  { nilai: 'web', label: 'Web' },
]);

export const FILTER_BAWAAN = Object.freeze({ periode: '12b', sumber: 'semua' });

import { BATAS_FREKUENSI } from '@data/batas';

const BENDA = Object.freeze({
  ulasanBaru: 'ulasan baru',
  laporanUlasan: 'laporan ulasan',
  laporanTempat: 'laporan data tempat',
  laporanSaran: 'laporan & saran',
});

// Teks galat 429 TERLALU_SERING. Angkanya sama dengan batas di backend (24 jam bergulir).
export const pesanTerlaluSering = (jenis) =>
  `Kamu sudah mencapai batas ${BATAS_FREKUENSI[jenis]} ${BENDA[jenis]} dalam 24 jam. ` +
  'Coba lagi nanti.';

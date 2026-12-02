import klien, { isi } from './client';

// Laporan & Saran (kontrak_api.md 4.3). badan: {topik, pesan}
export const kirim = (badan) => klien.post('/laporan-saran', badan).then(isi);

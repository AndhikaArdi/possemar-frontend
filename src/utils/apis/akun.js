import klien, { isi } from './client';

export const daftar = (badan) => klien.post('/daftar', badan).then(isi); // U-20

export const masuk = (badan) => klien.post('/masuk', badan).then(isi); // U-21

export const masukGoogle = (badan) => klien.post('/masuk/google', badan).then(isi); // U-22

export const keluar = () => klien.post('/keluar').then(isi); // U-23

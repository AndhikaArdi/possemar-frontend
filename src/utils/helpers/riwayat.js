import { angka } from './format';

// Aturan tampilan tab Riwayat Pembaruan Data (fitur_admin_pembaruan_data.md 4)

// Status pekerjaan di Riwayat (warna lencana sama dengan kanvas)
export const STATUS_PEKERJAAN = Object.freeze({
  berjalan: { label: 'Berjalan', warna: 'kuning' },
  selesai: { label: 'Selesai', warna: 'biru' },
  gagal: { label: 'Gagal', warna: 'oranye' },
  dibatalkan: { label: 'Dibatalkan', warna: 'abu' },
  dilewati: { label: 'Dilewati', warna: 'abu' },
});

// Alasan cron dilewati (`pesan_error` baris `dilewati`, PA-08)
export const LABEL_DILEWATI = Object.freeze({
  pekerjaan_lain_berjalan: 'Pekerjaan lain sedang berjalan',
  jeda_belum_lewat: 'Jeda 24 jam sejak run terakhir belum lewat',
});

// Jenis perubahan review satu run (A-82)
export const LABEL_PERUBAHAN = Object.freeze({
  baru: { label: 'Baru', warna: 'biru' },
  teks_berubah: { label: 'Teks berubah', warna: 'kuning' },
  hilang: { label: 'Hilang', warna: 'oranye' },
  muncul_lagi: { label: 'Muncul lagi', warna: 'abu' },
});

export const pemicuPekerjaan = (p) =>
  p.pemicu === 'cron' ? 'Cron' : (p.dimulai_oleh?.nama ?? 'Admin');

export const durasiPekerjaan = (p) =>
  p.selesai && p.status !== 'dilewati'
    ? (Date.parse(p.selesai) - Date.parse(p.mulai)) / 1000
    : null;

// 45 → "45 dtk"; 1860 → "31 mnt"; 3900 → "1 j 5 mnt"
export const durasiSingkat = (detik) => {
  if (detik === null || detik === undefined || detik < 0) return '–';
  if (detik < 60) return `${Math.round(detik)} dtk`;
  const menit = Math.round(detik / 60);
  return menit < 60 ? `${menit} mnt` : `${Math.floor(menit / 60)} j ${menit % 60} mnt`;
};

// Kolom "Hasil" Riwayat: ringkasan singkat menurut jenis dan status
export const teksHasilPekerjaan = (p) => {
  const r = p.ringkasan ?? {};
  if (p.status === 'dilewati') return LABEL_DILEWATI[p.pesan_error] ?? 'Dilewati';
  if (p.status === 'berjalan') {
    return p.kemajuan
      ? `${angka(p.kemajuan.selesai)}/${angka(p.kemajuan.total)} berjalan`
      : 'Berjalan';
  }
  if (p.status === 'gagal') return p.pesan_error ?? 'Gagal';
  if (p.status === 'dibatalkan') {
    return p.jenis === 'tambah_kantor' && r.nama ? `${r.nama} tidak disimpan` : 'Dibatalkan';
  }
  if (p.jenis === 'perbarui_data') {
    return `+${angka(r.review_baru)} baru · ${angka(r.review_hilang)} hilang · ${angka(r.ditahan)} ditahan`;
  }
  if (p.jenis === 'analisis') {
    return `${angka(r.dianalisis)} review, ${angka(r.gagal)} gagal${r.mode === 'versi_lama' ? ' (versi lama)' : ''}`;
  }
  if (p.jenis === 'tambah_kantor') {
    const ulasan = r.jumlah_ulasan_google ?? null;
    return `${r.nama ?? 'Kantor pos'} ${r.disimpan ? 'disimpan' : 'belum disimpan'}${ulasan !== null ? ` · ${angka(ulasan)} ulasan` : ''}`;
  }
  if (p.jenis === 'persetujuan_tempat') return `Data baru ${r.kantor?.nama ?? 'tempat'} disimpan`;
  return '–';
};

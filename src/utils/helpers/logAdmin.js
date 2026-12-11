import { labelAlasanSembunyikan } from '@data/alasanSembunyikan';
import { KELOMPOK_AKSI } from '@data/logAdmin';
import { LABEL_PERAN } from '@data/menuAdmin';

const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;
const tanggal = (nilai) => (nilai && POLA_TANGGAL.test(nilai) ? nilai : '');
const angkaUrl = (nilai) => (/^\d+$/.test(nilai ?? '') ? Number(nilai) : null);

// URL Log Aktivitas: admin (id), aksi (kelompok), dari, sampai (YYYY-MM-DD, WIB)
export const bacaParamLog = (cari) => ({
  admin: angkaUrl(cari.get('admin')),
  aksi: KELOMPOK_AKSI.some((k) => k.nilai === cari.get('aksi')) ? cari.get('aksi') : null,
  dari: tanggal(cari.get('dari')),
  sampai: tanggal(cari.get('sampai')),
});

// Parameter A-11; null bila rentang tanggal terbalik (tidak dikirim)
export const paramApiLog = (p) => {
  if (p.dari && p.sampai && p.dari > p.sampai) return null;
  return {
    admin: p.admin ?? undefined,
    aksi: KELOMPOK_AKSI.find((k) => k.nilai === p.aksi)?.aksi.join(',') ?? undefined,
    dari: p.dari || undefined,
    sampai: p.sampai || undefined,
  };
};

// Baris tanpa admin (6.3 [DIPUTUSKAN 2026-11-25])
export const labelAdminLog = (l) => {
  if (l.admin) return l.admin.nama;
  return l.rincian?.pemicu === 'cron' ? 'Sistem (cron)' : 'Email tidak terdaftar';
};

export const sasaranLog = (l) => {
  if (l.sasaran_nama) return l.sasaran_nama;
  if (l.sasaran_jenis && l.sasaran_id !== null && l.sasaran_id !== undefined) {
    return `${l.sasaran_jenis.replace(/_/g, ' ')} #${l.sasaran_id}`;
  }
  return '–';
};

const nilaiPendek = (v) => {
  if (v === null || v === undefined) return '–';
  if (Array.isArray(v)) return v.map(nilaiPendek).join(' → ');
  if (typeof v === 'object') return '…';
  return String(v);
};

// Ringkasan satu baris dari `rincian` (teks lengkap tetap tampil saat baris dibuka)
export const ringkasRincian = (l) => {
  const r = l.rincian ?? {};
  if (l.aksi === 'ubah_peran' && r.lama && r.baru) {
    return `${LABEL_PERAN[r.lama] ?? r.lama} → ${LABEL_PERAN[r.baru] ?? r.baru}`;
  }
  if (l.aksi === 'buat_admin' && r.peran) return `Peran ${LABEL_PERAN[r.peran] ?? r.peran}`;
  if (r.alasan && /sembunyikan/.test(l.aksi)) return `Alasan: ${labelAlasanSembunyikan(r.alasan)}`;
  if (r.pemicu === 'cron') return 'Dijalankan otomatis (cron)';
  const pasangan = Object.entries(r).filter(([, v]) => v !== null && v !== undefined);
  if (pasangan.length === 0) return '–';
  return pasangan
    .slice(0, 3)
    .map(([k, v]) => `${k.replace(/_/g, ' ')}: ${nilaiPendek(v)}`)
    .join(' · ');
};

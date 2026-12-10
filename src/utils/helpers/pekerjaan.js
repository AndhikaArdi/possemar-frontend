import { angka } from './format';

// Aturan tampilan pekerjaan latar belakang (fitur_admin_pembaruan_data.md 2, fitur_perbarui_data.md 7)

export const LABEL_JENIS_PEKERJAAN = Object.freeze({
  perbarui_data: 'Perbarui Data',
  analisis: 'Update Analisis',
  tambah_kantor: 'Tambah Kantor Pos',
  persetujuan_tempat: 'Persetujuan Tempat',
});

export const STATUS_AKHIR = Object.freeze(['selesai', 'gagal', 'dibatalkan', 'dilewati']);
export const sudahBerakhir = (pekerjaan) => STATUS_AKHIR.includes(pekerjaan?.status);

// Deret langkah Perbarui Data; "selesai" bukan nilai `tahap` (tahap = null setelah berakhir)
export const TAHAP_PERBARUI = Object.freeze([
  { kode: 'menyiapkan', label: 'Menyiapkan', keterangan: 'Kunci, target' },
  { kode: 'scraping', label: 'Scraping', keterangan: 'Apify berjalan' },
  { kode: 'mengunduh', label: 'Mengunduh', keterangan: 'Hasil run diambil' },
  { kode: 'memvalidasi', label: 'Memvalidasi', keterangan: 'Cek Place ID, review' },
  { kode: 'menyimpan', label: 'Menyimpan', keterangan: 'Per kantor pos' },
  { kode: 'selesai', label: 'Selesai', keterangan: 'Ringkasan hasil' },
]);

// Indeks langkah yang sedang berjalan; selesai = langkah terakhir; gagal/dibatalkan = -1
export const posisiTahap = (daftar, pekerjaan) => {
  if (!pekerjaan) return -1;
  if (pekerjaan.status === 'selesai') return daftar.length - 1;
  if (pekerjaan.status !== 'berjalan') return -1;
  return daftar.findIndex((t) => t.kode === pekerjaan.tahap);
};

// Status baris tabel per Place ID → label + warna lencana. Baris terambil dengan catatan
// = "Perlu perhatian"; baris terambil saat tahap menyimpan = "Menyimpan".
const STATUS_TEMPAT = {
  menunggu: { label: 'Menunggu', warna: 'abu' },
  terambil: { label: 'Terambil', warna: 'biru' },
  perlu_perhatian: { label: 'Perlu perhatian', warna: 'kuning' },
  menyimpan: { label: 'Menyimpan', warna: 'abu' },
  diperbarui: { label: 'Diperbarui', warna: 'biru' },
  ditahan: { label: 'Ditahan', warna: 'kuning' },
  disetujui: { label: 'Disetujui', warna: 'biru' },
  tidak_ditemukan: { label: 'Tidak dikembalikan', warna: 'oranye' },
  gagal: { label: 'Gagal', warna: 'oranye' },
};

export const statusTempat = (baris, tahap = null) => {
  if (baris.status === 'terambil' && tahap === 'menyimpan') return STATUS_TEMPAT.menyimpan;
  if (baris.status === 'terambil' && baris.pesan) return STATUS_TEMPAT.perlu_perhatian;
  return STATUS_TEMPAT[baris.status] ?? { label: baris.status, warna: 'abu' };
};

export const perluPerhatian = (baris) =>
  Boolean(baris.pesan) || ['ditahan', 'gagal', 'tidak_ditemukan'].includes(baris.status);

// Baris yang sudah masuk di atas (terbaru dulu), baris menunggu di bawah (urut nama)
export const urutkanTempat = (daftar) => {
  const waktu = (b) => Date.parse(b.terambil_pada ?? b.diubah_pada) || 0;
  const masuk = daftar.filter((b) => b.status !== 'menunggu').sort((a, b) => waktu(b) - waktu(a));
  const tunggu = daftar
    .filter((b) => b.status === 'menunggu')
    .sort((a, b) => a.kantor.nama.localeCompare(b.kantor.nama, 'id'));
  return [...masuk, ...tunggu];
};

// Angka pratinjau (selama scraping) atau angka akhir (setelah menyimpan) satu baris
export const angkaPerubahan = (baris) => {
  const akhir = baris.review_baru !== null && baris.review_baru !== undefined;
  return {
    baru: akhir ? baris.review_baru : baris.pratinjau_baru,
    berubah: akhir ? baris.review_berubah : baris.pratinjau_berubah,
    hilang: akhir ? baris.review_hilang : baris.pratinjau_hilang,
  };
};

export const ringkasPerubahan = (daftar) =>
  daftar.reduce(
    (jumlah, b) => {
      const a = angkaPerubahan(b);
      return {
        baru: jumlah.baru + (a.baru ?? 0),
        berubah: jumlah.berubah + (a.berubah ?? 0),
        hilang: jumlah.hilang + (a.hilang ?? 0),
        ditahan:
          jumlah.ditahan + (b.status === 'ditahan' || /^Akan ditahan/.test(b.pesan ?? '') ? 1 : 0),
      };
    },
    { baru: 0, berubah: 0, hilang: 0, ditahan: 0 },
  );

// "ChIJ…7kQ2"
export const pendekkanPlaceId = (id) =>
  id && id.length > 10 ? `${id.slice(0, 4)}…${id.slice(-4)}` : (id ?? '');

const dua = (n) => String(n).padStart(2, '0');

// 872 → "14:32"; 3725 → "1:02:05"
export const teksDurasi = (detik) => {
  if (detik === null || detik === undefined || detik < 0) return '–';
  const d = Math.floor(detik);
  const jam = Math.floor(d / 3600);
  const menit = Math.floor((d % 3600) / 60);
  const sisa = d % 60;
  return jam > 0 ? `${jam}:${dua(menit)}:${dua(sisa)}` : `${menit}:${dua(sisa)}`;
};

// Perkiraan sisa (selalu berlabel perkiraan di layar)
export const teksSisa = (detik) => {
  if (detik === null || detik === undefined) return null;
  if (detik < 60) return 'kurang dari 1 menit';
  return `sekitar ${angka(Math.round(detik / 60))} menit`;
};

// Jam WIB "09.42"
const FORMAT_JAM = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
export const jamWib = (iso) => {
  const w = new Date(iso);
  return Number.isNaN(w.getTime()) ? '' : FORMAT_JAM.format(w);
};

// Judul tab browser (fitur_admin_pembaruan_data.md 2.5)
export const judulTabPekerjaan = (pekerjaan, dasar) => {
  if (!pekerjaan) return dasar;
  if (pekerjaan.status === 'berjalan') {
    const k = pekerjaan.kemajuan;
    return k ? `(${angka(k.selesai)}/${angka(k.total)}) ${dasar}` : `… ${dasar}`;
  }
  if (pekerjaan.status === 'selesai') return `✓ Selesai · ${dasar}`;
  if (pekerjaan.status === 'gagal') return `✕ Gagal · ${dasar}`;
  if (pekerjaan.status === 'dibatalkan') return `✕ Dibatalkan · ${dasar}`;
  return dasar;
};

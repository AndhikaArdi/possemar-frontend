import { ASPEK } from '@data/aspek';
import { cariKecamatan } from '@data/kecamatan';

// Aturan halaman Per Kantor Pos admin (fitur_admin_analisis_kantor.md 1–2)

// Kolom skor aspek bawaan (5 no. 1 [DIPUTUSKAN 2026-11-22])
export const ASPEK_KOLOM_BAWAAN = 'pelayanan_petugas_staf';

// Nilai `urut` A-25 (bentuk_respons_admin.md 9 tabel C). Arah tetap dari backend: yang terburuk
// dulu (D-277). `kolom` = kunci kolom tabel yang menampilkan panah; `arah` untuk aria-sort.
export const URUT_KANTOR = Object.freeze([
  { nilai: 'negatif', label: '% negatif tertinggi', kolom: 'negatif', arah: 'turun' },
  { nilai: 'rating', label: 'Rating terendah', kolom: 'rating', arah: 'naik' },
  { nilai: 'ulasan', label: 'Ulasan terbanyak', kolom: 'ulasan', arah: 'turun' },
  { nilai: 'skor', label: 'Skor aspek terendah', kolom: 'skor', arah: 'naik' },
  { nilai: 'nama', label: 'Nama A–Z', kolom: 'nama', arah: 'naik' },
]);

// Penanda kecil di baris dan kepala detail. `ada_laporan` null (Pemantau) = tidak dirender.
export const PENANDA_KANTOR = Object.freeze([
  { kunci: 'perlu_perhatian', label: 'Perlu perhatian', warna: 'oranye' },
  { kunci: 'ada_laporan', label: 'Ada laporan', warna: 'kuning' },
  { kunci: 'target_nonaktif', label: 'Target nonaktif', warna: 'abu' },
]);

export const penandaKantor = (penanda) => PENANDA_KANTOR.filter((p) => penanda?.[p.kunci] === true);

// Saringan cepat di atas tabel; disaring di frontend dari daftar A-25 yang sudah dimuat (Q3 6.9).
// `laporan` hanya ada bila backend mengirim jumlah laporan (bukan Pemantau).
export const SARING_KANTOR = Object.freeze([
  { nilai: 'semua', label: 'Semua', cocok: () => true },
  { nilai: 'perhatian', label: 'Perlu perhatian', cocok: (b) => b.penanda.perlu_perhatian },
  {
    nilai: 'laporan',
    label: 'Ada laporan',
    cocok: (b) => b.penanda.ada_laporan === true,
    butuhLaporan: true,
  },
  { nilai: 'nonaktif', label: 'Target nonaktif', cocok: (b) => b.penanda.target_nonaktif },
  { nilai: 'kurang', label: 'Data kurang', cocok: (b) => !b.data_cukup },
]);

// Backend mengirim `ada_laporan` boolean untuk Admin/Superuser dan null untuk Pemantau (PA-10)
export const adaJumlahLaporan = (daftar) => daftar.some((b) => b.penanda?.ada_laporan !== null);

export const BAWAAN_KANTOR = Object.freeze({
  aspek: ASPEK_KOLOM_BAWAAN,
  urut: 'negatif',
  saring: 'semua',
});

const salahSatu = (nilai, daftar, bawaan) => (daftar.includes(nilai) ? nilai : bawaan);

// Pilihan halaman dari URL; nilai tak dikenal kembali ke bawaan
export const bacaParamKantor = (cari) => {
  const kec = cariKecamatan(cari.get('kecamatan'));
  return {
    q: (cari.get('q') ?? '').trim(),
    kecamatan: kec ? kec.id : null,
    aspek: salahSatu(
      cari.get('aspek'),
      ASPEK.map((a) => a.kode),
      BAWAAN_KANTOR.aspek,
    ),
    urut: salahSatu(
      cari.get('urut'),
      URUT_KANTOR.map((u) => u.nilai),
      BAWAAN_KANTOR.urut,
    ),
    saring: salahSatu(
      cari.get('saring'),
      SARING_KANTOR.map((s) => s.nilai),
      BAWAAN_KANTOR.saring,
    ),
  };
};

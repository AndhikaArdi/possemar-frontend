export class GalatMock extends Error {
  constructor(status, kode, pesan, rincian = null, header = {}) {
    super(pesan);
    this.status = status;
    this.kode = kode;
    this.rincian = rincian;
    this.header = header;
  }
}

export const galat = (status, kode, pesan, rincian, header) =>
  new GalatMock(status, kode, pesan, rincian, header);

// Galat yang sering dipakai, dengan pesan siap tampil
export const G = Object.freeze({
  belumMasuk: () => galat(401, 'BELUM_MASUK', 'Silakan masuk terlebih dahulu.'),
  sesiBerakhir: () => galat(401, 'SESI_BERAKHIR', 'Sesi Anda sudah berakhir. Silakan masuk lagi.'),
  kredensialSalah: () => galat(401, 'KREDENSIAL_SALAH', 'Email atau kata sandi salah.'),
  aksesDitolak: (pesan = 'Anda tidak punya akses untuk tindakan ini.') =>
    galat(403, 'AKSES_DITOLAK', pesan),
  tidakDitemukan: (pesan = 'Data tidak ditemukan.') => galat(404, 'TIDAK_DITEMUKAN', pesan),
  tidakTersedia: (pesan = 'Data ini tidak tersedia lagi.') => galat(404, 'TIDAK_TERSEDIA', pesan),
  sudahAda: (pesan) => galat(409, 'SUDAH_ADA', pesan),
  validasi: (isian) =>
    galat(422, 'VALIDASI_GAGAL', 'Periksa kembali isian Anda.', {
      isian: isian.map(([nama, pesan]) => ({ nama, pesan })),
    }),
  tidakValid: (pesan = 'Permintaan tidak valid.') => galat(400, 'PERMINTAAN_TIDAK_VALID', pesan),
  terlaluSering: (detik = 3600) =>
    galat(
      429,
      'TERLALU_SERING',
      'Terlalu sering. Coba lagi nanti.',
      { coba_lagi_detik: detik },
      { 'Retry-After': String(detik) },
    ),
  kuotaFotoPenuh: () =>
    galat(503, 'KUOTA_FOTO_PENUH', 'Unggah foto sedang dinonaktifkan sementara.', null, {
      'Retry-After': '3600',
    }),
});

// Kursor tak tembus pandang: base64 dari posisi berikutnya
const keKursor = (posisi) => btoa(JSON.stringify({ p: posisi }));
const dariKursor = (kursor) => {
  if (!kursor) return 0;
  try {
    const { p } = JSON.parse(atob(kursor));
    if (Number.isInteger(p) && p >= 0) return p;
  } catch {
    // jatuh ke galat di bawah
  }
  throw G.tidakValid('Kursor tidak valid.');
};

export const angkaBatas = (nilai, bawaan, maks = 100) => {
  if (nilai === null || nilai === undefined || nilai === '') return bawaan;
  const n = Number(nilai);
  if (!Number.isInteger(n) || n < 1) throw G.tidakValid('Parameter batas tidak valid.');
  return Math.min(n, maks);
};

// Potong daftar + bentuk meta {berikutnya, batas}
export const halaman = (daftar, query, bawaan = 20, maks = 100) => {
  const batas = angkaBatas(query.get('batas'), bawaan, maks);
  const mulai = dariKursor(query.get('sebelum'));
  const isi = daftar.slice(mulai, mulai + batas);
  const lanjut = mulai + batas < daftar.length;
  return { isi, meta: { berikutnya: lanjut ? keKursor(mulai + batas) : null, batas } };
};

export const turunMenurut = (kunci) => (a, b) =>
  a[kunci] < b[kunci] ? 1 : a[kunci] > b[kunci] ? -1 : 0;

export const potong = (teks, maks) => {
  if (!teks || teks.length <= maks) return teks ?? '';
  const sebagian = teks.slice(0, maks);
  const spasi = sebagian.lastIndexOf(' ');
  return `${(spasi > maks * 0.6 ? sebagian.slice(0, spasi) : sebagian).trimEnd()}…`;
};

export const nomorTiket = (id) => `#LS-${String(id).padStart(4, '0')}`;

// Batas frekuensi 24 jam bergulir
export const dalam24Jam = (db, daftar, penggunaId) =>
  daftar.filter(
    (x) => x.pengguna_id === penggunaId && db.jam() - Date.parse(x.dibuat_pada) < 86400000,
  ).length;

// Batas frekuensi per akun. Mode MSW "terlalu-sering" membuat semua batas langsung penuh.
export const lewatBatas = (db, daftar, penggunaId, batas) =>
  db.terlaluSering || dalam24Jam(db, daftar, penggunaId) >= batas;

export const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

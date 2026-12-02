// SEMENTARA: ukuran analisis admin untuk MSW (fitur_admin_data_analitik.md 3–5, PA-01).
// Satu modul untuk semua halaman admin, seperti rencana statistikAdmin.js di backend.
import { ASPEK } from '@data/aspek';
import { ulasanTampil } from './db';

const HARI_MS = 24 * 60 * 60 * 1000;
const WIB_MS = 7 * 60 * 60 * 1000;
export const BATAS = 5;
export const KODE_10 = ASPEK.map((a) => a.kode);
export const KODE_11 = [...KODE_10, 'lainnya'];

const awalHariWib = (ms) => Math.floor((ms + WIB_MS) / HARI_MS) * HARI_MS - WIB_MS;
const iso = (ms) => new Date(ms).toISOString();
const satu = (x) => Math.round(x * 10) / 10;

// Rentang periode (PA-01): 30h/90h termasuk hari ini; 12b bergulir; lalu = sama panjang sebelumnya
export const rentangPeriode = (periode, sekarang) => {
  if (periode === 'semua') return { dari: null, sampai: sekarang, lalu: null };
  let dari;
  if (periode === '12b') {
    const t = new Date(sekarang + WIB_MS);
    dari = Date.UTC(t.getUTCFullYear() - 1, t.getUTCMonth(), t.getUTCDate()) - WIB_MS;
  } else {
    dari = awalHariWib(sekarang) - ((periode === '30h' ? 30 : 90) - 1) * HARI_MS;
  }
  return { dari, sampai: sekarang, lalu: { dari: dari - (sekarang - dari), sampai: dari } };
};

export const bentukFilter = (periode, sumber, r) => ({
  periode,
  sumber,
  dari: r.dari === null ? null : iso(r.dari),
  sampai: iso(r.sampai),
  lalu_dari: r.lalu ? iso(r.lalu.dari) : null,
  lalu_sampai: r.lalu ? iso(r.lalu.sampai) : null,
});

const cocokSumber = (sumber) => (u) =>
  sumber === 'semua' || u.sumber === (sumber === 'web' ? 'web' : 'google_maps');

// Ulasan tampil dalam rentang [dari, sampai) untuk sumber tertentu
export const dalamRentang = (db, sumber, dari, sampai) =>
  ulasanTampil(db)
    .filter(cocokSumber(sumber))
    .filter((u) => {
      const t = Date.parse(u.tanggal_ulasan);
      return (dari === null || t >= dari) && t <= sampai;
    });

export const hitungSebutan = (daftar, kode) => {
  const h = { positif: 0, netral: 0, negatif: 0 };
  daftar.forEach((u) =>
    u.aspek.forEach((a) => {
      if (kode && a.aspek !== kode) return;
      if (a.sentimen === 'positive') h.positif += 1;
      else if (a.sentimen === 'negative') h.negatif += 1;
      else h.netral += 1;
    }),
  );
  return h;
};

export const skorDari = (h) => {
  const n = h.positif + h.netral + h.negatif;
  return n >= BATAS ? Math.round((((h.positif - h.negatif) / n + 1) / 2) * 100) : null;
};

export const persenNegatif = (h) => {
  const n = h.positif + h.netral + h.negatif;
  return n >= BATAS ? satu((h.negatif / n) * 100) : null;
};

const selisih = (a, b) => (a === null || b === null || b === undefined ? null : satu(a - b));

// SebutanAspek (bentuk_respons_admin.md 2.3); `lalu` = daftar ulasan periode lalu (boleh null)
export const sebutanAspek = (kode, daftar, lalu) => {
  const h = hitungSebutan(daftar, kode);
  const skor = skorDari(h);
  return {
    aspek: kode,
    ...h,
    n: h.positif + h.netral + h.negatif,
    skor,
    persen_negatif: persenNegatif(h),
    perubahan: lalu ? selisih(skor, skorDari(hitungSebutan(lalu, kode))) : null,
  };
};

export const ratingRata = (daftar) => {
  const b = daftar.filter((u) => u.rating);
  return b.length >= BATAS ? satu(b.reduce((s, u) => s + u.rating, 0) / b.length) : null;
};

// Angka {nilai, n, perubahan}
export const angka = (nilai, n, nilaiLalu) => ({
  nilai,
  n,
  perubahan: nilaiLalu === undefined ? null : selisih(nilai, nilaiLalu),
});

export const angkaRating = (daftar, lalu) =>
  angka(ratingRata(daftar), daftar.filter((u) => u.rating).length, lalu ? ratingRata(lalu) : null);

export const angkaNegatif = (daftar, lalu, kode) => {
  const h = hitungSebutan(daftar, kode);
  return angka(
    persenNegatif(h),
    h.positif + h.netral + h.negatif,
    lalu ? persenNegatif(hitungSebutan(lalu, kode)) : null,
  );
};

// Bulan kalender WIB 'YYYY-MM' dari waktu
export const bulanWib = (ms) => new Date(ms + WIB_MS).toISOString().slice(0, 7);

const daftarBulan = (dari, sampai) => {
  const hasil = [];
  const awal = new Date(dari + WIB_MS);
  let y = awal.getUTCFullYear();
  let m = awal.getUTCMonth();
  const akhir = bulanWib(sampai);
  for (;;) {
    const kunci = `${y}-${String(m + 1).padStart(2, '0')}`;
    hasil.push(kunci);
    if (kunci >= akhir) break;
    m += 1;
    if (m === 12) {
      m = 0;
      y += 1;
    }
  }
  return hasil;
};

// Titik tren per bulan; `isi(daftarBulanIni)` menambahkan field menurut halaman
export const trenBulanan = (daftar, dari, sampai, isi) => {
  const mulai = dari ?? Math.min(...daftar.map((u) => Date.parse(u.tanggal_ulasan)));
  const awalSebagian = new Date(mulai + WIB_MS).getUTCDate() !== 1;
  return daftarBulan(mulai, sampai).map((bulan, i) => {
    const bulanIni = daftar.filter((u) => bulanWib(Date.parse(u.tanggal_ulasan)) === bulan);
    return { bulan, sebagian: i === 0 && awalSebagian, ...isi(bulanIni) };
  });
};

export const titikTren = (kode) => (bulanIni) => {
  const h = hitungSebutan(bulanIni, kode);
  return {
    jumlah_ulasan: bulanIni.length,
    persen_negatif: persenNegatif(h),
    n: h.positif + h.netral + h.negatif,
  };
};

// Pasangan "perlu perhatian" (fitur_admin_data_analitik.md 5), tanpa batas jumlah
export const perluPerhatian = (kelompok, lalu) => {
  const hasil = [];
  kelompok.forEach(({ jenis, id, nama, daftar, daftarLalu }) => {
    KODE_10.forEach((kode) => {
      const h = hitungSebutan(daftar, kode);
      const skor = skorDari(h);
      if (skor === null) return;
      const skorLalu = lalu ? skorDari(hitungSebutan(daftarLalu, kode)) : null;
      const turun = skorLalu !== null && skorLalu - skor >= 15;
      if (skor < 40 || turun) {
        hasil.push({
          jenis,
          id,
          nama,
          aspek: kode,
          skor,
          perubahan: skorLalu === null ? null : skor - skorLalu,
          n: h.positif + h.netral + h.negatif,
          negatif: h.negatif,
          tingkat: h.negatif * (100 - skor),
        });
      }
    });
  });
  return hasil.sort((a, b) => b.tingkat - a.tingkat).map(({ tingkat: _t, ...sisa }) => sisa);
};

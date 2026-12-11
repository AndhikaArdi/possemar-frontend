import { ASPEK } from '@data/aspek';
import { KECAMATAN } from '@data/kecamatan';
import { ulasanTampil } from './db';
import { VERSI_ANALISIS, VERSI_LAMA } from './dbAdmin';
import { hitungSebutan, skorDari } from './statistikAdmin';

const iso = (ms) => new Date(ms).toISOString();
const KODE_10 = ASPEK.map((a) => a.kode);
// Backend sungguhan: maks. 200 review per batch. Contoh kecil agar beberapa batch terlihat.
export const UKURAN_BATCH_CONTOH = 5;
export const DETIK_PER_BATCH = 4;
// Batch ke-2 selalu diulang sekali (contoh pesan "diulang"); dengan ?msw=batch-gagal batch itu
// gagal setelah 3 percobaan dan reviewnya ditandai gagal (fitur_update_analisis.md 6)
export const BATCH_DIULANG = 2;

// Jadwal tahap (detik sejak mulai)
const JADWAL = {
  perbarui_data: [
    ['menyiapkan', 0],
    ['scraping', 5],
    ['mengunduh', 65],
    ['memvalidasi', 70],
    ['menyimpan', 75],
  ],
  analisis: [
    ['membangunkan_ml', 0],
    ['mengambil', 8],
    ['menganalisis', 10],
  ],
  tambah_kantor: [
    ['menyiapkan', 0],
    ['scraping', 3],
  ],
  persetujuan_tempat: [['menyimpan', 0]],
};

// {tahap: waktu mulai} untuk tahap yang sudah dicapai (kartu penanda tahap)
export const tahapMulai = (job, sekarangMs) => {
  const mulaiMs = Date.parse(job.mulai);
  const akhirMs = job.selesai ? Date.parse(job.selesai) : sekarangMs;
  const hasil = {};
  (JADWAL[job.jenis] ?? []).forEach(([nama, detik]) => {
    if (mulaiMs + detik * 1000 <= akhirMs) hasil[nama] = iso(mulaiMs + detik * 1000);
  });
  return hasil;
};

const durasi = (job) => {
  if (job.jenis === 'perbarui_data') return 95;
  if (job.jenis === 'analisis') return 10 + DETIK_PER_BATCH * job.sim.batchTotal + 3;
  if (job.jenis === 'tambah_kantor') return 15;
  return 4;
};

const tahapPada = (job, t) => {
  let tahap = null;
  JADWAL[job.jenis].forEach(([nama, mulai]) => {
    if (t >= mulai) tahap = nama;
  });
  if (job.jenis === 'analisis' && t >= 10 + DETIK_PER_BATCH * job.sim.batchTotal) {
    tahap = 'menghitung_statistik';
  }
  return tahap;
};

export const perluDianalisis = (db, mode = 'biasa') =>
  db.ulasan
    .filter((u) => !u.hilang_pada && !u.disembunyikan_admin_pada)
    .map((u) => {
      if (mode === 'versi_lama') {
        return u.analisis?.status === 'selesai' && u.analisis.versi === VERSI_LAMA
          ? { u, alasan: null }
          : null;
      }
      if (!u.analisis) return { u, alasan: 'baru' };
      if (u.analisis.status === 'gagal') return { u, alasan: 'gagal_sebelumnya' };
      if (u.teks_berubah) return { u, alasan: 'teks_berubah' };
      return null;
    })
    .filter(Boolean);

// Skor aspek per kantor pos dan kecamatan: {"kantor:12:parkir": 46}. Disimpan di awal Update
// Analisis untuk tabel "Perubahan skor" (fitur_admin_pembaruan_data.md 3.3)
const petaSkor = (db) => {
  const tampil = ulasanTampil(db);
  const peta = new Map();
  const isi = (jenis, id, daftar) =>
    KODE_10.forEach((kode) =>
      peta.set(`${jenis}:${id}:${kode}`, skorDari(hitungSebutan(daftar, kode))),
    );
  db.kantor
    .filter((k) => !k.disembunyikan_pada)
    .forEach((k) =>
      isi(
        'kantor',
        k.id,
        tampil.filter((u) => u.kantor_id === k.id),
      ),
    );
  KECAMATAN.forEach((kec) => {
    const kantor = new Set(db.kantor.filter((k) => k.kecamatan_id === kec.id).map((k) => k.id));
    isi(
      'kecamatan',
      kec.id,
      tampil.filter((u) => kantor.has(u.kantor_id)),
    );
  });
  return peta;
};

const perubahanSkor = (db, sebelum) => {
  const sesudah = petaSkor(db);
  const nama = (jenis, id) =>
    jenis === 'kantor'
      ? db.kantor.find((k) => k.id === id)?.nama
      : KECAMATAN.find((k) => k.id === id)?.nama;
  return [...sesudah.entries()]
    .map(([kunci, skor]) => {
      const [jenis, id, aspek] = kunci.split(':');
      return { jenis, id: Number(id), aspek, sebelum: sebelum.get(kunci) ?? null, sesudah: skor };
    })
    .filter((r) => r.sebelum !== null && r.sesudah !== null && r.sebelum !== r.sesudah)
    .sort((a, b) => Math.abs(b.sesudah - b.sebelum) - Math.abs(a.sesudah - a.sebelum))
    .slice(0, 20)
    .map((r) => ({ ...r, nama: nama(r.jenis, r.id) ?? '' }));
};

export const buatPekerjaan = (db, jenis, { admin, kunci, lain = {}, sim = {} }) => {
  db.idBerikut.pekerjaan += 1;
  const sekarang = iso(db.jam());
  const job = {
    id: db.idBerikut.pekerjaan,
    jenis,
    pemicu: 'admin',
    dimulai_oleh: admin.id,
    status: 'berjalan',
    tahap: JADWAL[jenis][0][0],
    mulai: sekarang,
    selesai: null,
    denyut_terakhir: sekarang,
    jumlah_target: null,
    jumlah_berhasil: null,
    jumlah_gagal: null,
    batas_biaya_usd: null,
    biaya_usd: null,
    pesan_error: null,
    kunci_idempoten: kunci ?? null,
    ringkasan: null,
    ...lain,
    sim: {
      linimasa: [{ pada: sekarang, teks: 'Kunci pekerjaan diambil.', jenis: 'info' }],
      ...sim,
    },
  };
  if (jenis === 'perbarui_data') {
    const target = db.target.filter((t) => t.aktif);
    job.jumlah_target = target.length;
    target.forEach((t) => {
      const k = db.kantor.find((x) => x.id === t.kantor_id);
      db.pekerjaanTempat.push({
        pekerjaan_id: job.id,
        kantor_id: t.kantor_id,
        status: 'menunggu',
        terambil_pada: null,
        ulasan_google_lama: k.jumlah_review_google,
        ulasan_google_baru: null,
        ulasan_terambil: null,
        skor_google_lama: k.skor_google,
        skor_google_baru: null,
        pratinjau_baru: null,
        pratinjau_berubah: null,
        pratinjau_hilang: null,
        review_baru: null,
        review_berubah: null,
        review_hilang: null,
        pesan: null,
        diubah_pada: sekarang,
      });
    });
  }
  if (jenis === 'analisis') {
    const perlu = perluDianalisis(db, lain.ringkasan?.mode ?? 'biasa');
    job.sim.perlu = perlu;
    job.sim.diproses = 0;
    job.sim.batchTotal = Math.max(1, Math.ceil(perlu.length / UKURAN_BATCH_CONTOH));
    job.sim.gagalId = new Set();
    job.sim.dampak = new Map();
    job.sim.skorAwal = petaSkor(db);
    job.sim.batchGagal = Boolean(db.batchGagal);
    job.jumlah_target = perlu.length;
    job.ringkasan = {
      dianalisis: 0,
      gagal: 0,
      jalur_aturan: 0,
      mode: 'biasa',
      ...job.ringkasan,
      terbaru: [],
    };
  }
  db.pekerjaan.unshift(job);
  return job;
};

const catatLinimasa = (job, ms, teks, jenis = 'info') => {
  if (!job.sim.linimasa.some((l) => l.teks === teks)) {
    job.sim.linimasa.push({ pada: iso(ms), teks, jenis });
  }
};

const sinkronPerbarui = (db, job, t, mulaiMs) => {
  const baris = db.pekerjaanTempat.filter((r) => r.pekerjaan_id === job.id);
  const n = baris.length;
  baris.forEach((r, i) => {
    const waktuAmbil = 5 + (60 * (i + 1)) / n;
    const waktuSimpan = 75 + (20 * (i + 1)) / n;
    const terakhir = i === n - 1;
    if (r.status === 'menunggu' && !terakhir && t >= waktuAmbil) {
      const baru = r.ulasan_google_lama + 1 + (i % 5);
      Object.assign(r, {
        status: 'terambil',
        terambil_pada: iso(mulaiMs + waktuAmbil * 1000),
        ulasan_google_baru: baru,
        ulasan_terambil: Math.min(baru, 500),
        skor_google_baru: r.skor_google_lama,
        pratinjau_baru: 1 + (i % 5),
        pratinjau_berubah: i % 3 === 0 ? 1 : 0,
        pratinjau_hilang: i === 2 ? 118 : 0,
        pesan: i === 2 ? 'Akan ditahan: review aktif 162 → 44 (contoh)' : null,
        diubah_pada: iso(mulaiMs + waktuAmbil * 1000),
      });
    }
    if (r.status === 'menunggu' && terakhir && t >= 65) {
      Object.assign(r, {
        status: 'tidak_ditemukan',
        pesan: 'Tidak dikembalikan Apify (contoh)',
        diubah_pada: iso(mulaiMs + 65000),
      });
    }
    if (r.status === 'terambil' && t >= waktuSimpan) {
      Object.assign(r, {
        status: i === 2 ? 'ditahan' : 'diperbarui',
        review_baru: i === 2 ? 0 : r.pratinjau_baru,
        review_berubah: i === 2 ? 0 : r.pratinjau_berubah,
        review_hilang: 0,
        diubah_pada: iso(mulaiMs + waktuSimpan * 1000),
      });
    }
  });
  const selesai = baris.filter((r) => r.status !== 'menunggu').length;
  job.biaya_usd = Math.round(selesai * 0.08 * 100) / 100;
  job.jumlah_berhasil = baris.filter((r) => ['diperbarui', 'terambil'].includes(r.status)).length;
  if (t >= 5) catatLinimasa(job, mulaiMs + 5000, 'Run Apify dimulai.');
  if (t >= 65)
    catatLinimasa(
      job,
      mulaiMs + 65000,
      'Run Apify selesai; 1 tempat tidak dikembalikan.',
      'peringatan',
    );
  if (t >= 75) catatLinimasa(job, mulaiMs + 75000, 'Mulai menyimpan per tempat.');
};

const negatif = (aspek) => aspek.filter((a) => a.sentimen === 'negative').length;

const sinkronAnalisis = (db, job, t, mulaiMs) => {
  const { perlu } = job.sim;
  const target =
    t < 10
      ? 0
      : Math.min(perlu.length, Math.floor(((t - 10) / DETIK_PER_BATCH) * UKURAN_BATCH_CONTOH));
  while (job.sim.diproses < target) {
    const { u, alasan } = perlu[job.sim.diproses];
    const noBatch = Math.floor(job.sim.diproses / UKURAN_BATCH_CONTOH) + 1;
    job.sim.diproses += 1;
    if (job.sim.batchGagal && noBatch === BATCH_DIULANG) {
      u.analisis = { ...(u.analisis ?? {}), status: 'gagal', pekerjaan_id: job.id };
      job.sim.gagalId.add(u.id);
      job.ringkasan.gagal += 1;
      continue;
    }
    const lama = u.aspek.map((a) => ({ ...a }));
    if (u.teks) {
      const sentimen = u.rating >= 4 ? 'positive' : u.rating <= 2 ? 'negative' : 'neutral';
      u.aspek = [{ aspek: KODE_10[u.id % 10], sentimen }];
      job.ringkasan.dianalisis += 1;
    } else {
      job.ringkasan.jalur_aturan += 1;
    }
    u.analisis = {
      status: 'selesai',
      label_source: u.teks ? 'model_svm' : 'rule_no_latin_text',
      versi: VERSI_ANALISIS,
      dianalisis_pada: iso(db.jam()),
      pekerjaan_id: job.id,
    };
    u.teks_berubah = false;
    const d = job.sim.dampak.get(u.kantor_id) ?? { dianalisis: 0, negatif_bertambah: 0 };
    d.dianalisis += 1;
    d.negatif_bertambah += Math.max(0, negatif(u.aspek) - negatif(lama));
    job.sim.dampak.set(u.kantor_id, d);
    job.ringkasan.terbaru.push({
      review_id: u.id,
      alasan,
      aspek_lama: alasan === 'teks_berubah' || job.ringkasan.mode === 'versi_lama' ? lama : null,
    });
    job.ringkasan.terbaru = job.ringkasan.terbaru.slice(-20);
  }
  job.jumlah_berhasil = job.sim.diproses - job.sim.gagalId.size;
  job.jumlah_gagal = job.sim.gagalId.size;
  if (t >= 8) catatLinimasa(job, mulaiMs + 8000, 'Layanan ML sudah bangun.');
};

const selesaikan = (db, job, mulaiMs) => {
  const akhir = mulaiMs + durasi(job) * 1000;
  job.status = 'selesai';
  job.tahap = null;
  job.selesai = iso(akhir);
  job.denyut_terakhir = iso(akhir);
  if (job.jenis === 'perbarui_data') {
    const baris = db.pekerjaanTempat.filter((r) => r.pekerjaan_id === job.id);
    job.jumlah_gagal = baris.filter((r) => r.status === 'tidak_ditemukan').length;
    job.ringkasan = {
      review_baru: baris.reduce((s, r) => s + (r.review_baru ?? 0), 0),
      review_berubah: baris.reduce((s, r) => s + (r.review_berubah ?? 0), 0),
      review_hilang: 0,
      ditahan: baris.filter((r) => r.status === 'ditahan').length,
    };
    db.infoDiperbarui = job.selesai;
  }
  if (job.jenis === 'analisis') {
    job.sim.perubahanSkor = perubahanSkor(db, job.sim.skorAwal);
  }
  if (job.jenis === 'tambah_kantor') {
    job.biaya_usd = 0.09;
    job.ringkasan = {
      ...job.ringkasan,
      siap: true,
      nama: 'Kantor Pos Contoh Baru',
      place_id: job.sim.placeId,
      kategori: 'Kantor Pos',
      jumlah_ulasan_google: 37,
    };
  }
  if (job.jenis === 'persetujuan_tempat') {
    const r = db.pekerjaanTempat.find(
      (x) => x.pekerjaan_id === job.sim.induk && x.kantor_id === job.sim.kantorId,
    );
    if (r) Object.assign(r, { status: 'disetujui', diubah_pada: job.selesai });
  }
  catatLinimasa(job, akhir, 'Pekerjaan selesai.');
};

// Perbarui keadaan satu pekerjaan menurut waktu sekarang
export const sinkron = (db, job) => {
  if (job.status !== 'berjalan') return job;
  const mulaiMs = Date.parse(job.mulai);
  const t = (db.jam() - mulaiMs) / 1000;
  job.tahap = tahapPada(job, t);
  job.denyut_terakhir = iso(db.jam());
  if (job.jenis === 'perbarui_data') sinkronPerbarui(db, job, t, mulaiMs);
  if (job.jenis === 'analisis') sinkronAnalisis(db, job, t, mulaiMs);
  if (t >= durasi(job)) selesaikan(db, job, mulaiMs);
  return job;
};

export const pekerjaanBerjalan = (db) => {
  db.pekerjaan.forEach((p) => sinkron(db, p));
  return db.pekerjaan.find((p) => p.status === 'berjalan') ?? null;
};

// {selesai, total} untuk penanda bilah atas
export const kemajuan = (db, job) => {
  if (job.status !== 'berjalan') return null;
  if (job.jenis === 'perbarui_data') {
    const baris = db.pekerjaanTempat.filter((r) => r.pekerjaan_id === job.id);
    const hitung =
      job.tahap === 'menyimpan'
        ? baris.filter((r) => !['menunggu', 'terambil'].includes(r.status)).length
        : baris.filter((r) => r.status !== 'menunggu').length;
    return { selesai: hitung, total: baris.length };
  }
  if (job.jenis === 'analisis') return { selesai: job.sim.diproses, total: job.sim.perlu.length };
  return null;
};

// Batal biasa → dibatalkan; "Hentikan paksa" (paksa) → gagal dengan pesan (kunci dibuka)
export const batalkan = (db, job, { paksa = false } = {}) => {
  // Hasil Tambah kantor pos yang selesai tetapi belum disimpan: "Batalkan" di pratinjau
  // (fitur_admin_kantor_pos.md 4: tercatat di Riwayat sebagai dibatalkan)
  if (job.jenis === 'tambah_kantor' && job.status === 'selesai' && !job.ringkasan?.disimpan) {
    job.status = 'dibatalkan';
    catatLinimasa(job, db.jam(), 'Hasil tidak disimpan; dibatalkan admin.', 'peringatan');
    return job;
  }
  if (job.status === 'berjalan') {
    job.status = paksa ? 'gagal' : 'dibatalkan';
    job.selesai = iso(db.jam());
    job.tahap = null;
    if (paksa) job.pesan_error = 'Dihentikan paksa oleh admin.';
    catatLinimasa(
      job,
      db.jam(),
      paksa ? 'Dihentikan paksa admin.' : 'Dibatalkan admin.',
      paksa ? 'galat' : 'peringatan',
    );
  }
  return job;
};

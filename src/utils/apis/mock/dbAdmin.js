const HARI_MS = 24 * 60 * 60 * 1000;
const iso = (ms) => new Date(ms).toISOString();

export const VERSI_ANALISIS = 'svm-v1.2+clean-v3';
export const VERSI_LAMA = 'svm-v1.1+clean-v2';

// Akun admin contoh (kata sandi karangan, hanya ada di kode dev)
export const AKUN_ADMIN_CONTOH = Object.freeze([
  Object.freeze({ email: 'super@example.com', kataSandi: 'contohsuper1', peran: 'superuser' }),
  Object.freeze({ email: 'rina@example.com', kataSandi: 'contohadmin1', peran: 'admin' }),
  Object.freeze({ email: 'pantau@example.com', kataSandi: 'contohpantau1', peran: 'pemantau' }),
  Object.freeze({ email: 'baru@example.com', kataSandi: 'Ab3x-Kp7m-Qr9t', peran: 'admin' }),
]);

// Place ID karangan berformat 27 karakter berawalan ChIJ (bukan Place ID sungguhan)
export const placeIdContoh = (id) => `ChIJContohPosSemar${String(id).padStart(9, '0')}`;

const buatAcak = (benih) => {
  let a = benih >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export const isiAdmin = (db) => {
  const acak = buatAcak(4242);
  const { sekarang } = db;
  const admin = (id, nama, email, peran, lain = {}) => ({
    id,
    nama,
    email,
    kata_sandi: null,
    peran,
    aktif: true,
    wajib_ganti_sandi: false,
    versi_token: 0,
    gagal_masuk: 0,
    dikunci_sampai: null,
    dibuat_oleh: 1,
    terakhir_masuk_pada: iso(sekarang - 2 * HARI_MS),
    dibuat_pada: iso(sekarang - 300 * HARI_MS + id * HARI_MS),
    ...lain,
  });
  const [su, ad, pm, br] = AKUN_ADMIN_CONTOH;
  db.admin = [
    admin(1, 'Super Contoh', su.email, 'superuser', {
      kata_sandi: su.kataSandi,
      dibuat_oleh: null,
    }),
    admin(2, 'Nonaktif Contoh', 'nonaktif@example.com', 'pemantau', {
      kata_sandi: 'contohnonaktif1',
      aktif: false,
    }),
    admin(3, 'Rina Contoh', ad.email, 'admin', { kata_sandi: ad.kataSandi }),
    admin(4, 'Pemantau Contoh', pm.email, 'pemantau', { kata_sandi: pm.kataSandi }),
    admin(5, 'Admin Baru Contoh', br.email, 'admin', {
      kata_sandi: br.kataSandi,
      wajib_ganti_sandi: true,
      terakhir_masuk_pada: null,
    }),
  ];

  // Target scraping: semua kantor pos, dua nonaktif (termasuk yang disembunyikan)
  db.target = db.kantor.map((k, i) => ({
    kantor_id: k.id,
    place_id: placeIdContoh(k.id),
    aktif: !k.disembunyikan_pada && i !== 5,
    catatan: i === 5 ? 'Place ID ditolak actor (contoh)' : null,
  }));
  const tersembunyi = db.kantor.find((k) => k.disembunyikan_pada);
  tersembunyi.disembunyikan_oleh = 3;
  tersembunyi.alasan_disembunyikan = 'Sudah tutup permanen';
  db.kantor.forEach((k) => {
    k.skor_google = Math.round((3.4 + acak() * 1.4) * 10) / 10;
    k.jumlah_review_google = 20 + Math.floor(acak() * 400);
  });

  // Status analisis per ulasan
  db.ulasan.forEach((u) => {
    if (!u.teks) {
      u.analisis = { status: 'selesai', label_source: 'rule_no_latin_text', versi: VERSI_ANALISIS };
    } else if (u.sumber === 'web' && u.id >= 4000) {
      u.analisis = null; // ulasan web baru: belum dianalisis
    } else if (acak() < 0.03) {
      u.analisis = { status: 'gagal', label_source: null, versi: VERSI_ANALISIS };
      u.aspek = [];
    } else {
      u.analisis = {
        status: 'selesai',
        label_source: 'model_svm',
        versi: acak() < 0.1 ? VERSI_LAMA : VERSI_ANALISIS,
      };
    }
    if (u.analisis) {
      u.analisis.dianalisis_pada = iso(sekarang - (11 + Math.floor(acak() * 40)) * HARI_MS);
      u.analisis.pekerjaan_id = 205;
    }
  });
  const budiDisembunyikan = db.ulasan.find((u) => u.id === 4002);
  budiDisembunyikan.analisis = {
    status: 'selesai',
    label_source: 'model_svm',
    versi: VERSI_ANALISIS,
    dianalisis_pada: iso(sekarang - 35 * HARI_MS),
    pekerjaan_id: 205,
  };
  budiDisembunyikan.disembunyikan_oleh = 3;
  budiDisembunyikan.teks_saat_disembunyikan =
    'Pelayanannya parah sekali, petugasnya membentak pengunjung.';

  // Laporan ulasan dan laporan data tempat dari pengguna contoh
  const ulasanGoogle = db.ulasan.filter((u) => u.sumber === 'google_maps' && !u.hilang_pada);
  const alasan = ['spam_promosi', 'kata_kasar', 'foto_tidak_pantas', 'salah_tempat'];
  let idLaporan = 500;
  [0, 1, 2, 3].forEach((n) => {
    const u = ulasanGoogle[n * 17];
    [8, 9, 10, 11].slice(0, 4 - n).forEach((pid, j) => {
      idLaporan += 1;
      db.laporanUlasan.push({
        id: idLaporan,
        pengguna_id: pid,
        review_id: u.id,
        alasan: alasan[(n + j) % 4],
        dibuat_pada: iso(sekarang - (n * 3 + j + 1) * HARI_MS),
        ditinjau_pada: n === 3 ? iso(sekarang - HARI_MS) : null,
        ditinjau_oleh: n === 3 ? 3 : null,
      });
    });
  });
  const jenis = ['jam_operasional', 'titik_lokasi', 'sudah_tutup', 'jam_operasional'];
  jenis.forEach((j, n) => {
    idLaporan += 1;
    db.laporanTempat.push({
      id: idLaporan,
      pengguna_id: 9 + (n % 3),
      kantor_id: db.kantor[n * 5].id,
      jenis: j,
      isi: n === 1 ? 'Pin di peta bergeser sekitar 200 m ke utara.' : null,
      dibuat_pada: iso(sekarang - (n * 6 + 2) * HARI_MS),
      ditinjau_pada: n === 3 ? iso(sekarang - 3 * HARI_MS) : null,
      ditinjau_oleh: n === 3 ? 3 : null,
    });
  });

  // Laporan & Saran pengguna lain (belum dibalas); balasan Budi dikirim admin Rina
  db.laporanSaran.push(
    {
      id: 45,
      pengguna_id: 8,
      topik: 'ulasan_bermasalah',
      pesan: 'Ada ulasan yang isinya promosi toko lain di halaman kantor pos dekat rumah saya.',
      dibuat_pada: iso(sekarang - HARI_MS),
    },
    {
      id: 44,
      pengguna_id: 9,
      topik: 'akun_login',
      pesan: 'Saya tidak bisa masuk dengan Google dari peramban di kantor.',
      dibuat_pada: iso(sekarang - 3 * HARI_MS),
    },
  );
  db.balasan.forEach((b) => {
    b.admin_id = 3;
  });

  // Riwayat pekerjaan contoh (tampil urut `mulai`; `arsip` = rincian run lama yang di backend
  // dibaca dari tabel, di sini dikarang)
  const pekerjaan = (id, jenisKerja, lain) => ({
    id,
    jenis: jenisKerja,
    pemicu: 'admin',
    dimulai_oleh: 3,
    status: 'selesai',
    tahap: null,
    mulai: null,
    selesai: null,
    denyut_terakhir: null,
    jumlah_target: null,
    jumlah_berhasil: null,
    jumlah_gagal: null,
    batas_biaya_usd: null,
    biaya_usd: null,
    pesan_error: null,
    kunci_idempoten: null,
    ringkasan: null,
    ...lain,
  });
  const waktuRun = (hari, menit) => ({
    mulai: iso(sekarang - hari * HARI_MS),
    selesai: iso(sekarang - hari * HARI_MS + menit * 60000),
  });
  const jumlahTarget = db.target.filter((t) => t.aktif).length;
  const arsipScraping = (id, hari, menit, biaya, eventTempat) => ({
    scraping: {
      tempat_selesai: jumlahTarget - (id === 204 ? 1 : 0),
      tempat_total: jumlahTarget,
      ulasan_terambil: 9000 + id * 3,
      kecepatan_per_menit: Math.round((jumlahTarget / menit) * 10) / 10,
      perkiraan_sisa_detik: null,
      terakhir_masuk: null,
      tanpa_kemajuan_menit: 0,
      apify: {
        status: 'SUCCEEDED',
        pesan: null,
        run_id: `contohRun${id}`,
        build: '0.0.0-contoh',
        memori_mb: 1024,
        timeout_detik: 3600,
        mulai: iso(sekarang - hari * HARI_MS + 60000),
        url_konsol: null,
        event_berbayar: { 'actor-start': 1, 'place-scraped': eventTempat, 'review-scraped': 8900 },
      },
    },
    linimasa: [
      { pada: iso(sekarang - hari * HARI_MS), teks: 'Kunci pekerjaan diambil.', jenis: 'info' },
      { pada: iso(sekarang - hari * HARI_MS + 60000), teks: 'Run Apify dimulai.', jenis: 'info' },
      {
        pada: iso(sekarang - hari * HARI_MS + (menit - 6) * 60000),
        teks:
          id === 204
            ? 'Run Apify selesai; 1 tempat tidak dikembalikan.'
            : `Run Apify selesai; biaya ${String(biaya).replace('.', ',')} USD.`,
        jenis: id === 204 ? 'peringatan' : 'info',
      },
      {
        pada: iso(sekarang - hari * HARI_MS + (menit - 5) * 60000),
        teks: 'Mulai menyimpan per tempat.',
        jenis: 'info',
      },
      {
        pada: iso(sekarang - hari * HARI_MS + menit * 60000),
        teks: 'Pekerjaan selesai.',
        jenis: 'info',
      },
    ],
  });
  const runLama = (id, hari, menit, biaya, baru, hilang, pemicu) =>
    pekerjaan(id, 'perbarui_data', {
      pemicu,
      dimulai_oleh: pemicu === 'cron' ? null : 3,
      ...waktuRun(hari, menit),
      jumlah_target: jumlahTarget,
      jumlah_berhasil: jumlahTarget,
      jumlah_gagal: 0,
      batas_biaya_usd: 4,
      biaya_usd: biaya,
      ringkasan: { review_baru: baru, review_berubah: 10, review_hilang: hilang, ditahan: 0 },
      arsip: arsipScraping(id, hari, menit, biaya, jumlahTarget),
    });
  db.pekerjaan = [
    pekerjaan(206, 'perbarui_data', {
      pemicu: 'cron',
      dimulai_oleh: null,
      status: 'dilewati',
      pesan_error: 'jeda_belum_lewat',
      ...waktuRun(5, 0),
    }),
    pekerjaan(205, 'analisis', {
      pemicu: 'cron',
      dimulai_oleh: null,
      ...waktuRun(11, 4),
      jumlah_target: 251,
      jumlah_berhasil: 247,
      jumlah_gagal: 4,
      ringkasan: { dianalisis: 247, gagal: 4, jalur_aturan: 31, mode: 'biasa', terbaru: [] },
      arsip: {
        analisis: {
          versi_model: VERSI_ANALISIS,
          rata_detik_per_batch: 4.1,
          dampak_kantor: [],
          perubahan_skor: [
            {
              jenis: 'kecamatan',
              id: 9,
              aspek: 'pelayanan_petugas_staf',
              sebelum: 38,
              sesudah: 31,
            },
            { jenis: 'kantor', id: 4, aspek: 'lokasi_aksesibilitas', sebelum: 33, sesudah: 24 },
            { jenis: 'kecamatan', id: 15, aspek: 'waktu_tunggu_antrean', sebelum: 34, sesudah: 28 },
            { jenis: 'kantor', id: 2, aspek: 'waktu_tunggu_antrean', sebelum: 29, sesudah: 37 },
            { jenis: 'kecamatan', id: 1, aspek: 'pengiriman_kurir', sebelum: 61, sesudah: 66 },
          ],
        },
        batch: [
          {
            no: 1,
            jumlah: 200,
            selesai: 200,
            gagal: 0,
            jalur_aturan: 25,
            percobaan: 1,
            durasi_detik: 4.3,
          },
          {
            no: 2,
            jumlah: 51,
            selesai: 47,
            gagal: 4,
            jalur_aturan: 6,
            percobaan: 3,
            durasi_detik: 13.8,
            pesan_error: 'Batas waktu habis; 4 review ditandai gagal (contoh).',
          },
        ],
      },
    }),
    pekerjaan(200, 'analisis', {
      pemicu: 'cron',
      dimulai_oleh: null,
      status: 'dilewati',
      pesan_error: 'pekerjaan_lain_berjalan',
      ...waktuRun(12, 0),
    }),
    pekerjaan(204, 'perbarui_data', {
      pemicu: 'cron',
      dimulai_oleh: null,
      ...waktuRun(12, 31),
      jumlah_target: jumlahTarget,
      jumlah_berhasil: jumlahTarget - 1,
      jumlah_gagal: 1,
      batas_biaya_usd: 4,
      biaya_usd: 3.12,
      ringkasan: { review_baru: 214, review_berubah: 18, review_hilang: 9, ditahan: 0 },
      arsip: arsipScraping(204, 12, 31, 3.12, jumlahTarget - 1),
    }),
    pekerjaan(203, 'tambah_kantor', {
      status: 'dibatalkan',
      ...waktuRun(18, 3),
      batas_biaya_usd: 0.5,
      biaya_usd: 0.09,
      ringkasan: {
        nama: 'Kantor Pos Contoh Percobaan',
        disimpan: false,
        kantor_id: null,
        place_id: 'ChIJContohPercobaan0000001',
        kategori: 'Kantor Pos',
        jumlah_ulasan_google: 12,
      },
    }),
    pekerjaan(202, 'analisis', {
      status: 'gagal',
      ...waktuRun(25, 2),
      pesan_error: 'Layanan ML tidak menjawab setelah 3 percobaan (contoh).',
      jumlah_target: 171,
      jumlah_berhasil: 0,
      jumlah_gagal: 171,
      ringkasan: { dianalisis: 0, gagal: 171, jalur_aturan: 0, mode: 'biasa', terbaru: [] },
      arsip: {
        analisis: {
          versi_model: null,
          rata_detik_per_batch: null,
          dampak_kantor: [],
          perubahan_skor: [],
        },
        batch: [
          {
            no: 1,
            jumlah: 171,
            selesai: 0,
            gagal: 171,
            jalur_aturan: 0,
            percobaan: 3,
            durasi_detik: null,
            pesan_error: 'Layanan ML tidak menjawab (contoh).',
          },
        ],
      },
    }),
    pekerjaan(201, 'perbarui_data', {
      ...waktuRun(26, 28),
      jumlah_target: jumlahTarget,
      jumlah_berhasil: jumlahTarget,
      jumlah_gagal: 0,
      batas_biaya_usd: 4,
      biaya_usd: 2.87,
      ringkasan: { review_baru: 171, review_berubah: 12, review_hilang: 6, ditahan: 1 },
      arsip: arsipScraping(201, 26, 28, 2.87, jumlahTarget),
    }),
    runLama(198, 40, 33, 2.64, 168, 5, 'cron'),
    runLama(197, 54, 30, 2.51, 140, 3, 'cron'),
    runLama(196, 68, 36, 2.73, 132, 7, 'admin'),
    runLama(195, 82, 29, 2.4, 120, 2, 'cron'),
  ];
  db.idBerikut.pekerjaan = 206;
  db.infoDiperbarui = db.pekerjaan.find((p) => p.id === 204).selesai;

  // Baris per tempat untuk run Perbarui Data contoh
  db.pekerjaanTempat = [];
  [204, 201, 198, 197, 196, 195].forEach((pid) => {
    const run = db.pekerjaan.find((p) => p.id === pid);
    db.target
      .filter((t) => t.aktif)
      .forEach((t, i) => {
        const lama = db.kantor.find((k) => k.id === t.kantor_id).jumlah_review_google;
        const baru = i === 0 && pid === 204 ? null : lama + Math.floor(acak() * 8);
        db.pekerjaanTempat.push({
          pekerjaan_id: pid,
          kantor_id: t.kantor_id,
          status:
            baru === null ? 'tidak_ditemukan' : pid === 201 && i === 3 ? 'disetujui' : 'diperbarui',
          terambil_pada: baru === null ? null : run.mulai,
          ulasan_google_lama: lama,
          ulasan_google_baru: baru,
          ulasan_terambil: baru === null ? null : Math.min(baru, 500),
          skor_google_lama: 4.2,
          skor_google_baru: baru === null ? null : 4.3,
          pratinjau_baru: baru === null ? null : Math.floor(acak() * 9),
          pratinjau_berubah: baru === null ? null : Math.floor(acak() * 2),
          pratinjau_hilang: baru === null ? null : Math.floor(acak() * 2),
          review_baru: baru === null ? null : Math.floor(acak() * 9),
          review_berubah: baru === null ? null : Math.floor(acak() * 2),
          review_hilang: baru === null ? null : Math.floor(acak() * 2),
          pesan: baru === null ? 'Tidak dikembalikan Apify (contoh)' : null,
          diubah_pada: run.selesai,
        });
      });
  });
  // Persetujuan tempat ditahan run 201 (baris ke-4 berstatus disetujui)
  const disetujui = db.pekerjaanTempat.find(
    (r) => r.pekerjaan_id === 201 && r.status === 'disetujui',
  );
  db.pekerjaan.push(
    pekerjaan(199, 'persetujuan_tempat', {
      ...waktuRun(25.9, 1),
      ringkasan: { kantor_id: disetujui.kantor_id },
    }),
  );
  disetujui.diubah_pada = db.pekerjaan.find((p) => p.id === 199).selesai;
  db.perubahanReview = ulasanGoogle.slice(0, 30).map((u, i) => ({
    id: 700 + i,
    pekerjaan_id: 204,
    review_id: u.id,
    kantor_id: u.kantor_id,
    jenis: ['baru', 'baru', 'teks_berubah', 'hilang', 'muncul_lagi'][i % 5],
    dibuat_pada: db.pekerjaan.find((p) => p.id === 204).selesai,
  }));

  // Log aktivitas contoh
  db.log = [];
  db.idBerikut.log = 900;
  const catat = (adminId, aksi, sasaranJenis, sasaranId, rincian, hariLalu) => {
    db.idBerikut.log += 1;
    db.log.push({
      id: db.idBerikut.log,
      admin_id: adminId,
      aksi,
      sasaran_jenis: sasaranJenis,
      sasaran_id: sasaranId,
      rincian,
      dibuat_pada: iso(sekarang - hariLalu * HARI_MS),
    });
  };
  catat(1, 'masuk', null, null, null, 40);
  catat(null, 'masuk_gagal', null, null, { ip: '182.253.xxx.xxx' }, 30);
  catat(3, 'sembunyikan_ulasan', 'review', 4002, { alasan: 'kata_kasar', keterangan: null }, 30);
  catat(
    3,
    'sembunyikan_kantor_pos',
    'kantor_pos',
    tersembunyi.id,
    {
      alasan: 'tutup_permanen',
      keterangan: null,
    },
    20,
  );
  catat(null, 'mulai_perbarui_data', 'pekerjaan', 204, { pemicu: 'cron' }, 12);
  catat(null, 'mulai_analisis', 'pekerjaan', 205, { pemicu: 'cron' }, 11);
  catat(3, 'balas_laporan', 'laporan_saran', 42, null, 2);
  catat(1, 'atur_ulang_sandi', 'admin', 5, null, 1);
  // Riwayat masuk dan ekspor 70 hari terakhir: lebih dari satu halaman A-11 (50 baris), agar
  // "Muat yang lebih lama" bisa dicoba (langkah 6.17)
  for (let i = 0; i < 60; i += 1) {
    const adminId = [1, 3, 4][i % 3];
    const hari = 70 - i - 0.3;
    if (i % 4 === 3) {
      catat(adminId, 'ekspor_laporan', null, null, { cakupan: 'kota', periode: '12b' }, hari);
    } else {
      catat(adminId, 'masuk', null, null, { ip: '36.72.xxx.xxx' }, hari);
    }
  }
  db.log.sort((a, b) => (a.dibuat_pada < b.dibuat_pada ? 1 : -1));
};

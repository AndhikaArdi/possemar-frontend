import { beforeEach, describe, expect, it } from 'vitest';
import { buatDb } from '@apis/mock/db';
import { layani } from '@apis/mock/layani';
import { RUTE_ADMIN, tokenAdmin } from '@apis/mock/ruteAdmin';
import { RUTE_USER, tokenUntuk } from '@apis/mock/ruteUser';

const KUNCI = {
  Filter: ['periode', 'sumber', 'dari', 'sampai', 'lalu_dari', 'lalu_sampai'],
  Angka: ['nilai', 'n', 'perubahan'],
  SebutanAspek: [
    'aspek',
    'positif',
    'netral',
    'negatif',
    'n',
    'skor',
    'persen_negatif',
    'perubahan',
  ],
  Admin: ['id', 'nama', 'email', 'peran', 'wajib_ganti_sandi', 'terakhir_masuk_pada'],
  UlasanAdmin: [
    'id',
    'sumber',
    'kantor',
    'rating',
    'cuplikan',
    'tanggal_ulasan',
    'aspek',
    'status_analisis',
    'status_tampil',
    'perlu_tinjau',
  ],
  Pekerjaan: [
    'id',
    'jenis',
    'pemicu',
    'dimulai_oleh',
    'status',
    'tahap',
    'mulai',
    'selesai',
    'denyut_terakhir',
    'macet',
    'kemajuan',
    'jumlah_target',
    'jumlah_berhasil',
    'jumlah_gagal',
    'batas_biaya_usd',
    'biaya_usd',
    'pesan_error',
    'ringkasan',
  ],
  TempatRun: [
    'kantor',
    'place_id',
    'status',
    'terambil_pada',
    'ulasan_google_lama',
    'ulasan_google_baru',
    'ulasan_terambil',
    'skor_google_lama',
    'skor_google_baru',
    'pratinjau_baru',
    'pratinjau_berubah',
    'pratinjau_hilang',
    'review_baru',
    'review_berubah',
    'review_hilang',
    'pesan',
    'diubah_pada',
  ],
  KantorData: [
    'id',
    'nama',
    'alamat',
    'telepon',
    'kecamatan_id',
    'lat',
    'lng',
    'jam_operasional',
    'jam_operasional_teks',
    'jam_terbaca',
    'disembunyikan',
    'target',
    'laporan_30_hari',
    'terakhir_discrape_pada',
    'hasil_scrape_terakhir',
    // D-306 (6.14): angka untuk dialog Sembunyikan kantor pos
    'jumlah_ulasan',
    'jumlah_favorit',
  ],
};

const SEMUA_KODE = [
  ...Array.from({ length: 11 }, (_, i) => i + 1),
  ...Array.from({ length: 10 }, (_, i) => i + 20),
  ...Array.from({ length: 15 }, (_, i) => i + 40),
  ...Array.from({ length: 8 }, (_, i) => i + 60),
  70,
  71,
  72,
  73,
  ...Array.from({ length: 9 }, (_, i) => i + 75),
  85,
  86,
  87,
].map((n) => `A-${String(n).padStart(2, '0')}`);

const kunci = (obj, nama) => expect(Object.keys(obj).sort()).toEqual([...KUNCI[nama]].sort());

const tanpaUndefined = (nilai) => {
  if (nilai === undefined) return false;
  if (Array.isArray(nilai)) return nilai.every(tanpaUndefined);
  if (nilai && typeof nilai === 'object') return Object.values(nilai).every(tanpaUndefined);
  return true;
};

let db;
let jam;
const SEMUA_RUTE = [...RUTE_USER, ...RUTE_ADMIN];

const minta = (method, alamat, { token, body, kunciIdem } = {}) => {
  const [path, query = ''] = alamat.split('?');
  const header = {};
  if (token) header.authorization = `Bearer ${token}`;
  if (kunciIdem) header['idempotency-key'] = kunciIdem;
  const hasil = layani(db, SEMUA_RUTE, { method, path, query, header, body });
  if (!hasil) throw new Error(`Tidak ada rute untuk ${method} ${alamat}`);
  if (hasil.body) expect(tanpaUndefined(hasil.body)).toBe(true);
  return hasil;
};

const token = (id) => tokenAdmin(db.admin.find((a) => a.id === id));
const SUPER = 1;
const ADMIN = 3;
const PEMANTAU = 4;
const lewat = (detik) => {
  jam += detik * 1000;
};

beforeEach(() => {
  jam = Date.parse('2026-12-02T09:00:00+07:00');
  db = buatDb({ sekarang: jam, jam: () => jam });
});

describe('cakupan, masuk, peran', () => {
  it('59 endpoint admin ada, masing-masing satu rute', () => {
    expect(RUTE_ADMIN.map((r) => r.kode).sort()).toEqual([...SEMUA_KODE].sort());
  });

  it('A-01: masuk berhasil; salah 5 kali mengunci akun dengan pesan yang sama', () => {
    const ok = minta('POST', '/admin/masuk', {
      body: { email: 'rina@example.com', kata_sandi: 'contohadmin1' },
    });
    expect(Object.keys(ok.body.data).sort()).toEqual(['admin', 'token']);
    kunci(ok.body.data.admin, 'Admin');
    for (let i = 0; i < 5; i += 1) {
      const salah = minta('POST', '/admin/masuk', {
        body: { email: 'rina@example.com', kata_sandi: 'x' },
      });
      expect(salah.body.galat.kode).toBe('KREDENSIAL_SALAH');
    }
    const terkunci = minta('POST', '/admin/masuk', {
      body: { email: 'rina@example.com', kata_sandi: 'contohadmin1' },
    });
    expect(terkunci.body.galat.kode).toBe('KREDENSIAL_SALAH');
    const nonaktif = minta('POST', '/admin/masuk', {
      body: { email: 'nonaktif@example.com', kata_sandi: 'contohnonaktif1' },
    });
    expect(nonaktif.body.galat.kode).toBe('KREDENSIAL_SALAH');
  });

  it('token user tidak diterima di /admin/...', () => {
    const tokenUser = tokenUntuk(db.pengguna.find((p) => p.id === 7));
    expect(minta('GET', '/admin/saya', { token: tokenUser }).body.galat.kode).toBe('SESI_BERAKHIR');
    expect(minta('GET', '/admin/saya').body.galat.kode).toBe('BELUM_MASUK');
  });

  it('wajib ganti sandi: hanya A-02 dan A-05; setelah ganti, token baru berlaku', () => {
    const lama = token(5);
    const tolak = minta('GET', '/admin/saya', { token: lama });
    expect(tolak.status).toBe(403);
    expect(tolak.body.galat.kode).toBe('WAJIB_GANTI_SANDI');
    const ganti = minta('POST', '/admin/saya/kata-sandi', {
      token: lama,
      body: { kata_sandi_lama: 'Ab3x-Kp7m-Qr9t', kata_sandi_baru: 'sandiBaruPanjang1' },
    });
    expect(Object.keys(ganti.body.data)).toEqual(['token']);
    expect(minta('GET', '/admin/saya', { token: lama }).body.galat.kode).toBe('SESI_BERAKHIR');
    expect(
      minta('GET', '/admin/saya', { token: ganti.body.data.token }).body.data.wajib_ganti_sandi,
    ).toBe(false);
  });

  it('Pemantau mendapat 403 di endpoint A·S dan S; Admin 403 di endpoint S', () => {
    const p = token(PEMANTAU);
    const u = db.ulasan.find((x) => x.sumber === 'google_maps' && !x.hilang_pada);
    ['/admin/laporan-ulasan', '/admin/data-kantor-pos', '/admin/akun', '/admin/log'].forEach(
      (a) => {
        const hasil = minta('GET', a, { token: p });
        expect(hasil.status).toBe(403);
        expect(hasil.body.galat.kode).toBe('AKSES_DITOLAK');
      },
    );
    expect(
      minta('POST', `/admin/ulasan/${u.id}/sembunyikan`, {
        token: p,
        body: { alasan: 'spam_promosi' },
      }).status,
    ).toBe(403);
    expect(minta('POST', '/admin/perbarui-data', { token: p, body: {} }).status).toBe(403);
    expect(minta('GET', '/admin/akun', { token: token(ADMIN) }).status).toBe(403);
    expect(minta('GET', '/admin/akun', { token: token(SUPER) }).status).toBe(200);
  });

  it('Pemantau: field moderasi bernilai null, bukan dihilangkan', () => {
    const p = token(PEMANTAU);
    expect(minta('GET', '/admin/ringkasan/status', { token: p }).body.data.antrean).toBeNull();
    const baris = minta('GET', '/admin/kantor-pos', { token: p }).body.data[0];
    expect(baris.penanda.ada_laporan).toBeNull();
    const id = db.laporanTempat[0].kantor_id;
    expect(
      minta('GET', `/admin/kantor-pos/${id}/analisis`, { token: p }).body.data.laporan_tempat,
    ).toBeNull();
    expect(minta('GET', '/admin/ulasan/4002', { token: p }).body.data.laporan).toBeNull();
    expect(
      minta('GET', '/admin/ulasan/4002', { token: token(ADMIN) }).body.data.laporan,
    ).not.toBeNull();
  });
});

describe('analisis', () => {
  it('A-20: Filter, KPI Angka, 10 SebutanAspek, tren 11 seri, maks. 8 perlu perhatian', () => {
    const d = minta('GET', '/admin/ringkasan?periode=90h', { token: token(PEMANTAU) }).body.data;
    kunci(d.filter, 'Filter');
    expect(d.filter.periode).toBe('90h');
    ['rating_rata', 'ulasan_periode', 'ulasan_baru_30_hari', 'persen_negatif'].forEach((k) =>
      kunci(d.kpi[k], 'Angka'),
    );
    expect(Object.keys(d.kpi.kantor_data_cukup).sort()).toEqual(['dari_total', 'nilai']);
    expect(d.aspek).toHaveLength(10);
    d.aspek.forEach((a) => kunci(a, 'SebutanAspek'));
    expect(Object.keys(d.tren.per_aspek)).toHaveLength(11);
    expect(Object.keys(d.tren.semua[0]).sort()).toEqual(
      ['bulan', 'jumlah_ulasan', 'n', 'persen_negatif', 'sebagian'].sort(),
    );
    expect(d.perlu_perhatian.length).toBeLessThanOrEqual(8);
    expect(d.heatmap).toHaveLength(16);
    expect(d.ulasan_negatif.length).toBeLessThanOrEqual(5);
    expect(minta('GET', '/admin/ringkasan?periode=7h', { token: token(ADMIN) }).status).toBe(400);
  });

  it('A-25: semua baris satu respons; peringkat hanya untuk data cukup', () => {
    const { body } = minta('GET', '/admin/kantor-pos?aspek=fasilitas_parkir', {
      token: token(ADMIN),
    });
    expect(body.meta.berikutnya).toBeNull();
    body.data.forEach((b) => {
      if (!b.data_cukup) expect(b.peringkat_kota).toBeNull();
      expect(Object.keys(b.skor_aspek).sort()).toEqual(['aspek', 'n', 'perubahan', 'skor']);
    });
    expect(body.data.some((b) => b.peringkat_kota === 1)).toBe(true);
  });

  it('A-25 urut terburuk dulu (rating dan skor naik, null di bawah); A-26 penanda dan Place ID', () => {
    const urut = (u) =>
      minta('GET', `/admin/kantor-pos?aspek=waktu_tunggu_antrean&urut=${u}`, {
        token: token(ADMIN),
      }).body.data.filter((b) => b.data_cukup);
    const rating = urut('rating').map((b) => b.rating_rata.nilai);
    const adaRating = rating.filter((v) => v !== null);
    expect(adaRating).toEqual([...adaRating].sort((a, b) => a - b));
    expect(rating.slice(adaRating.length).every((v) => v === null)).toBe(true);
    const skor = urut('skor').map((b) => b.skor_aspek.skor);
    const adaSkor = skor.filter((v) => v !== null);
    expect(adaSkor).toEqual([...adaSkor].sort((a, b) => a - b));
    expect(skor.slice(adaSkor.length).every((v) => v === null)).toBe(true);

    const id = db.laporanTempat[0].kantor_id;
    const a = minta('GET', `/admin/kantor-pos/${id}/analisis`, { token: token(ADMIN) }).body.data;
    expect(a.kantor.place_id).toMatch(/^ChIJ/);
    expect(a.kantor).toHaveProperty('terakhir_discrape_pada');
    expect(a.penanda.ada_laporan).toBe(true);
    const p = minta('GET', `/admin/kantor-pos/${id}/analisis`, { token: token(PEMANTAU) }).body
      .data;
    expect(p.penanda.ada_laporan).toBeNull();
  });

  it('A-24 lainnya boleh; A-28 nama berkas; A-29 berkas unduhan', () => {
    const t = token(ADMIN);
    expect(minta('GET', '/admin/aspek/lainnya', { token: t }).body.data.kpi.peringkat).toBeNull();
    expect(minta('GET', '/admin/aspek/bukan', { token: t }).status).toBe(404);
    const e = minta('GET', '/admin/ekspor/data?cakupan=kecamatan&id=15&periode=30h', { token: t })
      .body.data;
    expect(e.info.nama_berkas).toBe('PosSemar_Tembalang_30-hari_2026-12-02');
    expect(e.wilayah.banding_kota).toHaveLength(10);
    const x = minta('GET', '/admin/ekspor/excel?cakupan=ulasan', { token: t });
    expect(x.header['Content-Disposition']).toContain(
      'PosSemar_Kota-Semarang_12-bulan_2026-12-02.xlsx',
    );
    expect(db.log[0].aksi).toBe('ekspor_laporan');
  });
});

describe('moderasi', () => {
  it('A-42/A-43: sembunyikan → user tidak melihat, pemilik web dapat notifikasi; munculkan kembali', () => {
    const t = token(ADMIN);
    const u = db.ulasan.find((x) => x.sumber === 'web' && x.pengguna_id === 9 && !x.hilang_pada);
    expect(
      minta('POST', `/admin/ulasan/${u.id}/sembunyikan`, { token: t, body: { alasan: 'lainnya' } })
        .status,
    ).toBe(422);
    const sembunyi = minta('POST', `/admin/ulasan/${u.id}/sembunyikan`, {
      token: t,
      body: { alasan: 'spam_promosi', keterangan: 'Berisi tautan toko' },
    }).body.data;
    kunci(sembunyi, 'UlasanAdmin');
    expect(sembunyi.status_tampil).toBe('disembunyikan');
    expect(u.alasan_disembunyikan).toBe('Spam atau promosi: Berisi tautan toko');
    expect(
      minta('POST', `/admin/ulasan/${u.id}/sembunyikan`, {
        token: t,
        body: { alasan: 'spam_promosi' },
      }).body.galat.kode,
    ).toBe('KEADAAN_BERUBAH');
    const notif = db.notifikasi.find((n) => n.pengguna_id === 9 && n.sasaran_id === u.id);
    expect(notif.jenis).toBe('ulasan_disembunyikan');
    const daftar = minta('GET', `/kantor-pos/${u.kantor_id}/ulasan?batas=100`).body.data;
    expect(daftar.some((x) => x.id === u.id)).toBe(false);
    expect(
      minta('POST', `/admin/ulasan/${u.id}/munculkan`, { token: t }).body.data.status_tampil,
    ).toBe('tampil');
  });

  it('A-45 teks lama; A-44 tetap sembunyikan mengosongkan tanda tinjau', () => {
    const t = token(ADMIN);
    const daftar = minta('GET', '/admin/ulasan-disembunyikan', { token: t }).body;
    expect(daftar.meta.jumlah_perlu_tinjau).toBe(1);
    const budi = daftar.data[0];
    expect(budi).toMatchObject({ id: 4002, perlu_tinjau: true });
    expect(budi.teks_lama).toContain('membentak');
    minta('POST', '/admin/ulasan/4002/tetap-sembunyikan', { token: t, body: {} });
    expect(
      minta('GET', '/admin/ulasan-disembunyikan', { token: t }).body.meta.jumlah_perlu_tinjau,
    ).toBe(0);
  });

  it('A-53: sisa [...] 422; balasan 201 membuat notifikasi; A-46 punya jumlah_7_hari', () => {
    const t = token(ADMIN);
    const sisa = minta('POST', '/admin/laporan-saran/45/balasan', {
      token: t,
      body: { judul: 'Tanggapan', isi: 'Kami sudah [tindakan yang diambil].' },
    });
    expect(sisa.status).toBe(422);
    const ok = minta('POST', '/admin/laporan-saran/45/balasan', {
      token: t,
      kunciIdem: 'kunci-1',
      body: {
        judul: 'Ulasan sudah kami tindak',
        isi: 'Terima kasih, ulasan itu sudah kami sembunyikan.',
      },
    });
    expect(ok.status).toBe(201);
    expect(Object.keys(ok.body.data).sort()).toEqual(
      ['admin', 'dibaca_pada', 'dibuat_pada', 'id', 'isi', 'judul'].sort(),
    );
    const ulang = minta('POST', '/admin/laporan-saran/45/balasan', {
      token: t,
      kunciIdem: 'kunci-1',
      body: {
        judul: 'Ulasan sudah kami tindak',
        isi: 'Terima kasih, ulasan itu sudah kami sembunyikan.',
      },
    });
    expect(ulang.body.data.id).toBe(ok.body.data.id);
    const tokenSari = tokenUntuk(db.pengguna.find((p) => p.id === 8));
    expect(
      minta('GET', '/notifikasi/jumlah-belum-dibaca', { token: tokenSari }).body.data.jumlah_pesan,
    ).toBe(1);
    expect(
      minta('GET', '/admin/laporan-ulasan', { token: t }).body.meta.jumlah_7_hari,
    ).toBeGreaterThan(0);
  });
});

describe('pekerjaan bertahap', () => {
  it('Perbarui Data: 202 → tahap bergerak lewat polling → selesai; kunci dan jeda', () => {
    const t = token(ADMIN);
    const mulai = minta('POST', '/admin/perbarui-data', {
      token: t,
      kunciIdem: 'pd-1',
      body: { batas_biaya_usd: 4, tetap_jalankan: true },
    });
    expect(mulai.status).toBe(202);
    kunci(mulai.body.data, 'Pekerjaan');
    const id = mulai.body.data.id;
    expect(
      minta('POST', '/admin/perbarui-data', { token: t, kunciIdem: 'pd-1', body: {} }).body.data.id,
    ).toBe(id);
    const kunciBersama = minta('POST', '/admin/jalankan-analisis', { token: t, body: {} });
    expect(kunciBersama.body.galat.kode).toBe('PEKERJAAN_BERJALAN');
    expect(kunciBersama.body.galat.rincian.pekerjaan.id).toBe(id);

    lewat(30);
    const aktif = minta('GET', '/admin/pekerjaan/aktif', { token: token(PEMANTAU) }).body.data;
    expect(aktif.tahap).toBe('scraping');
    expect(aktif.kemajuan.selesai).toBeGreaterThan(0);
    const tempat = minta('GET', `/admin/pekerjaan/${id}/tempat`, { token: t }).body;
    tempat.data.forEach((r) => kunci(r, 'TempatRun'));
    const waktu = tempat.meta.waktu_server;

    lewat(50);
    expect(minta('GET', `/admin/pekerjaan/${id}`, { token: t }).body.data.tahap).toBe('menyimpan');
    const berubah = minta('GET', `/admin/pekerjaan/${id}/tempat?sejak=${waktu}`, { token: t }).body
      .data;
    expect(berubah.length).toBeGreaterThan(0);
    expect(berubah.length).toBeLessThan(tempat.data.length);

    lewat(20);
    const akhir = minta('GET', `/admin/pekerjaan/${id}`, { token: t }).body.data;
    expect(akhir.status).toBe('selesai');
    expect(akhir.ringkasan.ditahan).toBe(1);
    expect(akhir.linimasa.length).toBeGreaterThan(2);
    expect(minta('GET', '/admin/pekerjaan/aktif', { token: t }).body.data).toBeNull();
    expect(minta('POST', '/admin/perbarui-data', { token: t, body: {} }).body.galat.kode).toBe(
      'JEDA_BELUM_LEWAT',
    );

    const ditahan = minta('GET', `/admin/pekerjaan/${id}/tempat?status=ditahan`, { token: t }).body
      .data[0];
    const setuju = minta('POST', `/admin/perbarui-data/${id}/tempat/${ditahan.kantor.id}/setujui`, {
      token: t,
    });
    expect(setuju.body.data.jenis).toBe('persetujuan_tempat');
    lewat(5);
    expect(
      minta('GET', `/admin/pekerjaan/${id}/tempat?status=disetujui`, { token: t }).body.data,
    ).toHaveLength(1);
  });

  it('PA-14: saat Perbarui Data berjalan, sembunyikan kantor 409; ubah telepon tetap boleh', () => {
    const t = token(ADMIN);
    minta('POST', '/admin/perbarui-data', { token: t, body: { tetap_jalankan: true } });
    const k = db.kantor[0];
    expect(
      minta('POST', `/admin/data-kantor-pos/${k.id}/sembunyikan`, {
        token: t,
        body: { alasan: 'tutup_permanen' },
      }).body.galat.kode,
    ).toBe('PEKERJAAN_BERJALAN');
    expect(
      minta('PATCH', `/admin/data-kantor-pos/${k.id}`, { token: t, body: { kecamatan_id: 2 } })
        .status,
    ).toBe(409);
    const ubah = minta('PATCH', `/admin/data-kantor-pos/${k.id}`, {
      token: t,
      body: { telepon: '(024) 555-0000' },
    });
    expect(ubah.status).toBe(200);
    kunci(ubah.body.data, 'KantorData');
    const batal = minta('POST', `/admin/pekerjaan/${db.pekerjaan[0].id}/batal`, { token: t });
    expect(batal.body.data.status).toBe('dibatalkan');
    expect(minta('POST', `/admin/pekerjaan/${db.pekerjaan[0].id}/batal`, { token: t }).status).toBe(
      200,
    );
  });

  it('Update Analisis: batch bergerak, antrean habis, 20 terbaru dengan alasan', () => {
    const t = token(ADMIN);
    const awal = minta('GET', '/admin/analisis/antrean', { token: t }).body.data;
    expect(awal.total).toBeGreaterThan(0);
    expect(awal.versi_lama[0].jumlah).toBeGreaterThan(0);
    const id = minta('POST', '/admin/jalankan-analisis', { token: t, body: {} }).body.data.id;
    lewat(5);
    expect(minta('GET', `/admin/pekerjaan/${id}`, { token: t }).body.data.tahap).toBe(
      'membangunkan_ml',
    );
    lewat(10);
    const batch = minta('GET', `/admin/pekerjaan/${id}/batch`, { token: t }).body.data;
    expect(batch[0].status).toBe('selesai');
    lewat(600);
    expect(minta('GET', `/admin/pekerjaan/${id}`, { token: t }).body.data.status).toBe('selesai');
    expect(minta('GET', '/admin/analisis/antrean', { token: t }).body.data.total).toBe(0);
    const terbaru = minta('GET', `/admin/pekerjaan/${id}/terbaru`, { token: t }).body.data;
    expect(terbaru.length).toBeLessThanOrEqual(20);
    expect(['baru', 'gagal_sebelumnya', 'teks_berubah']).toContain(terbaru[0].alasan);
  });

  it('Tambah kantor pos: validasi, pratinjau setelah run, simpan 201', () => {
    const t = token(ADMIN);
    expect(
      minta('POST', '/admin/tambah-kantor', { token: t, body: { place_id: 'salah' } }).status,
    ).toBe(422);
    expect(
      minta('POST', '/admin/tambah-kantor', {
        token: t,
        body: { tautan: 'https://maps.example.com/?q=kantor' },
      }).body.galat.rincian.isian[0].pesan,
    ).toContain('tidak memuat Place ID');
    expect(
      minta('POST', '/admin/tambah-kantor', { token: t, body: { place_id: db.target[0].place_id } })
        .body.galat.kode,
    ).toBe('SUDAH_ADA');
    const placeId = 'ChIJBaruContohPosSemar00001';
    const id = minta('POST', '/admin/tambah-kantor', {
      token: t,
      body: { tautan: `https://www.google.com/maps/search/?api=1&query_place_id=${placeId}` },
    }).body.data.id;
    expect(minta('GET', `/admin/tambah-kantor/${id}/pratinjau`, { token: t }).body.galat.kode).toBe(
      'KEADAAN_BERUBAH',
    );
    lewat(16);
    expect(
      minta('GET', `/admin/tambah-kantor/${id}/pratinjau`, { token: t }).body.data.place_id,
    ).toBe(placeId);
    const simpan = minta('POST', `/admin/tambah-kantor/${id}/simpan`, {
      token: t,
      body: { kecamatan_id: 12 },
    });
    expect(simpan.status).toBe(201);
    expect(simpan.body.data.target.place_id).toBe(placeId);
  });
});

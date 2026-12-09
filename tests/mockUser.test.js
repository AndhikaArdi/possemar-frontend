import { beforeEach, describe, expect, it } from 'vitest';
import { ASPEK } from '@data/aspek';
import { AKUN_CONTOH, buatDb } from '@apis/mock/db';
import { layani } from '@apis/mock/layani';
import { RUTE_USER, tokenUntuk } from '@apis/mock/ruteUser';

const KUNCI = {
  Foto: ['jenis', 'url', 'url_kecil', 'inisial', 'indeks_warna'],
  FotoUlasan: ['id', 'url', 'url_kecil'],
  SkorAspek: ['aspek', 'skor', 'jumlah'],
  KartuLokasi: [
    'id',
    'nama',
    'alamat',
    'kecamatan_id',
    'foto_url',
    'rating_rata',
    'jumlah_ulasan',
    'skor_aspek',
  ],
  Ulasan: [
    'id',
    'sumber',
    'kantor',
    'penulis',
    'rating',
    'teks',
    'tanggal_ulasan',
    'foto',
    'jumlah_membantu',
    'saya',
    'disembunyikan',
    'disorot',
  ],
  Pengguna: [
    'id',
    'nama_tampilan',
    'email',
    'foto',
    'jumlah_ulasan',
    'punya_kata_sandi',
    'google_terhubung',
    'lokasi_tersimpan',
    'dibuat_pada',
  ],
  meta: ['berikutnya', 'batas'],
};

const SEMUA_KODE = [
  ...['01', '02', '03', '05', '06', '07', '08', '09', '10', '11', '12', '13'],
  ...['20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '31', '32', '33'],
  ...['34', '35', '40', '41', '42', '43', '44', '45', '46', '47', '50', '51', '52', '53'],
  ...['54', '55'],
].map((n) => `U-${n}`);

const kunci = (obj, nama) => expect(Object.keys(obj).sort()).toEqual([...KUNCI[nama]].sort());

const cekFoto = (f) => kunci(f, 'Foto');
const cekSkor = (s) => kunci(s, 'SkorAspek');
const cekKartu = (k) => {
  kunci(k, 'KartuLokasi');
  if (k.skor_aspek) cekSkor(k.skor_aspek);
};
const cekUlasan = (u) => {
  kunci(u, 'Ulasan');
  expect(Object.keys(u.kantor).sort()).toEqual(['id', 'nama']);
  expect(Object.keys(u.penulis).sort()).toEqual(['foto', 'nama']);
  cekFoto(u.penulis.foto);
  u.foto.forEach((f) => kunci(f, 'FotoUlasan'));
  expect(Object.keys(u.saya).sort()).toEqual(['membantu', 'milik_saya']);
};

const tanpaUndefined = (nilai) => {
  if (nilai === undefined) return false;
  if (Array.isArray(nilai)) return nilai.every(tanpaUndefined);
  if (nilai && typeof nilai === 'object') return Object.values(nilai).every(tanpaUndefined);
  return true;
};

let db;
let jam;

const minta = (method, alamat, { token, body } = {}) => {
  const [path, query = ''] = alamat.split('?');
  const hasil = layani(db, RUTE_USER, {
    method,
    path,
    query,
    header: token ? { authorization: `Bearer ${token}` } : {},
    body,
  });
  if (!hasil) throw new Error(`Tidak ada rute untuk ${method} ${alamat}`);
  if (hasil.body) expect(tanpaUndefined(hasil.body)).toBe(true);
  return hasil;
};

const tokenBudi = () => tokenUntuk(db.pengguna.find((p) => p.id === 7));
const tokenSari = () => tokenUntuk(db.pengguna.find((p) => p.id === 8));

beforeEach(() => {
  jam = Date.parse('2026-12-02T09:00:00+07:00');
  db = buatDb({ sekarang: jam, jam: () => jam });
});

describe('cakupan dan basis data contoh', () => {
  it('42 endpoint user ada, masing-masing satu rute', () => {
    expect(RUTE_USER.map((r) => r.kode).sort()).toEqual([...SEMUA_KODE].sort());
  });

  it('data contoh memakai nama karangan dan sama setiap kali dibuat', () => {
    const lagi = buatDb({ sekarang: jam, jam: () => jam });
    expect(db.kantor.length).toBeGreaterThan(30);
    expect(db.kantor.every((k) => k.nama.startsWith('Kantor Pos Contoh '))).toBe(true);
    expect(lagi.ulasan.map((u) => u.teks)).toEqual(db.ulasan.map((u) => u.teks));
  });
});

describe('data publik', () => {
  it('U-01: 10 bagian urutan tetap, maks. 6 kartu urut skor_urut, 6 ulasan bertek', () => {
    const { status, body } = minta('GET', '/beranda');
    expect(status).toBe(200);
    expect(Object.keys(body.data).sort()).toEqual([
      'kecamatan_terbanyak',
      'terbaik_per_aspek',
      'ulasan_terbaru',
    ]);
    expect(body.data.terbaik_per_aspek.map((b) => b.aspek)).toEqual(ASPEK.map((a) => a.kode));
    body.data.terbaik_per_aspek.forEach((b) => {
      expect(b.kantor_pos.length).toBeLessThanOrEqual(6);
      b.kantor_pos.forEach((k) => {
        cekKartu(k);
        expect(k.skor_aspek.aspek).toBe(b.aspek);
        expect(k.skor_aspek.skor).not.toBeNull();
      });
    });
    const { daftar, berikutnya } = body.data.ulasan_terbaru;
    expect(daftar).toHaveLength(6);
    daftar.forEach((u) => {
      cekUlasan(u);
      expect(u.teks).toBeTruthy();
    });
    const lanjut = minta('GET', `/ulasan/terbaru?sebelum=${berikutnya}`);
    expect(lanjut.body.data[0].id).not.toBe(daftar[0].id);
    kunci(lanjut.body.meta, 'meta');
  });

  it('U-01: kecamatan_terbanyak = ulasan terbanyak yang lolos batas (sama dengan U-09)', () => {
    const { kecamatan_terbanyak: terbanyak } = minta('GET', '/beranda').body.data;
    const wilayah = minta('GET', '/wilayah/statistik').body.data.filter(
      (w) => w.jumlah_ulasan >= 5,
    );
    const maks = Math.max(...wilayah.map((w) => w.jumlah_ulasan));
    expect(Object.keys(terbanyak)).toEqual(['kecamatan_id']);
    expect(wilayah.find((w) => w.kecamatan_id === terbanyak.kecamatan_id).jumlah_ulasan).toBe(maks);

    db.ulasan.forEach((u) => {
      u.hilang_pada = '2026-12-01T00:00:00+07:00';
    });
    expect(minta('GET', '/beranda').body.data.kecamatan_terbanyak).toBeNull();
  });

  it('U-02: aspek tak dikenal 404; Data kurang di bawah; kursor tanpa duplikat', () => {
    expect(minta('GET', '/ranking/lainnya').body.galat.kode).toBe('TIDAK_DITEMUKAN');
    expect(minta('GET', '/ranking/fasilitas_parkir?urut=acak').status).toBe(400);
    const satu = minta('GET', '/ranking/fasilitas_parkir?batas=100').body;
    expect(Object.keys(satu.meta).sort()).toEqual(['batas', 'berikutnya', 'jumlah_total']);
    const skor = satu.data.map((k) => k.skor_aspek.skor);
    const pertamaKurang = skor.indexOf(null);
    if (pertamaKurang >= 0) expect(skor.slice(pertamaKurang).every((s) => s === null)).toBe(true);
    const a = minta('GET', '/ranking/fasilitas_parkir?batas=5').body;
    const b = minta('GET', `/ranking/fasilitas_parkir?batas=5&sebelum=${a.meta.berikutnya}`).body;
    const id = [...a.data, ...b.data].map((k) => k.id);
    expect(new Set(id).size).toBe(10);
    expect(id).toEqual(satu.data.slice(0, 10).map((k) => k.id));
  });

  it('U-05: semua kantor tampil tanpa meta, 10 aspek dengan skor_urut', () => {
    const { body } = minta('GET', '/kantor-pos/ringkasan');
    expect(body.meta).toBeUndefined();
    expect(body.data.some((k) => k.id === db.idKantorTersembunyi)).toBe(false);
    const k = body.data[0];
    expect(Object.keys(k).sort()).toEqual(
      [
        'id',
        'nama',
        'alamat',
        'kecamatan_id',
        'lat',
        'lng',
        'foto_url',
        'rating_rata',
        'jumlah_ulasan',
        'jam_operasional',
        'aspek',
      ].sort(),
    );
    expect(k.aspek).toHaveLength(10);
    expect(Object.keys(k.aspek[0]).sort()).toEqual(['aspek', 'jumlah', 'skor', 'skor_urut']);
  });

  it('U-06: tamu, user login, 404 TIDAK_DITEMUKAN dan TIDAK_TERSEDIA', () => {
    const tamu = minta('GET', '/kantor-pos/1').body.data;
    expect(tamu.saya).toEqual({ sudah_diulas: false, favorit: false, ulasan_saya: null });
    expect(tamu.aspek).toHaveLength(10);
    tamu.aspek.forEach(cekSkor);
    expect(Object.keys(tamu.sebaran_bintang)).toEqual(['1', '2', '3', '4', '5']);
    const milik = db.ulasan.find((u) => u.id === 4000);
    const login = minta('GET', `/kantor-pos/${milik.kantor_id}`, { token: tokenBudi() }).body.data;
    expect(login.saya.sudah_diulas).toBe(true);
    expect(login.saya.favorit).toBe(true);
    cekUlasan(login.saya.ulasan_saya);
    expect(minta('GET', '/kantor-pos/9999').body.galat.kode).toBe('TIDAK_DITEMUKAN');
    expect(minta('GET', `/kantor-pos/${db.idKantorTersembunyi}`).body.galat.kode).toBe(
      'TIDAK_TERSEDIA',
    );
  });

  it('U-07: ulasan sorot di atas; sorot hilang → sorot_tersedia false; tersembunyi hanya untuk pemilik', () => {
    const disembunyikan = db.ulasan.find((u) => u.id === 4002);
    const alamat = `/kantor-pos/${disembunyikan.kantor_id}/ulasan`;
    const lain = db.ulasan.find(
      (u) => u.kantor_id === disembunyikan.kantor_id && u.id !== 4002 && !u.hilang_pada,
    );
    const sorot = minta('GET', `${alamat}?sorot=${lain.id}`).body;
    expect(sorot.data[0]).toMatchObject({ id: lain.id, disorot: true });
    expect(sorot.meta.sorot_tersedia).toBe(true);
    expect(minta('GET', `${alamat}?sorot=4002`).body.meta.sorot_tersedia).toBe(false);
    expect(minta('GET', alamat).body.meta.sorot_tersedia).toBeNull();
    const tamu = minta('GET', `${alamat}?batas=100`).body.data;
    expect(tamu.some((u) => u.id === 4002)).toBe(false);
    const pemilik = minta('GET', `${alamat}?batas=100`, { token: tokenBudi() }).body.data;
    const punyaBudi = pemilik.find((u) => u.id === 4002);
    cekUlasan(punyaBudi);
    expect(punyaBudi.disembunyikan).toEqual({
      alasan: 'Mengandung kata kasar atau tidak pantas',
      menunggu_tinjauan: true,
    });
  });

  it('U-08, U-09: 16 kecamatan dengan kode; wilayah Data kurang rating null', () => {
    const kec = minta('GET', '/kecamatan').body.data;
    expect(kec.map((k) => k.kode)).toEqual(
      Array.from({ length: 16 }, (_, i) => `smg-${String(i + 1).padStart(2, '0')}`),
    );
    const wilayah = minta('GET', '/wilayah/statistik').body.data;
    expect(wilayah).toHaveLength(16);
    const mijen = wilayah.find((w) => w.nama === 'Mijen');
    expect(mijen.rating_rata).toBeNull();
    expect(mijen.aspek.every((a) => a.skor === null)).toBe(true);
    const tembalang = wilayah.find((w) => w.nama === 'Tembalang');
    expect(tembalang.rating_rata).not.toBeNull();
  });

  it('U-10: dekat tanpa login 401; tanpa lokasi tersimpan → kosong + lokasi_tersimpan false', () => {
    expect(minta('GET', '/lets-review?mode=dekat').body.galat.kode).toBe('BELUM_MASUK');
    const sari = minta('GET', '/lets-review?mode=dekat', { token: tokenSari() }).body;
    expect(sari).toEqual({
      data: [],
      meta: { lokasi_tersimpan: false, semua_sudah_diulas: false },
    });
    const acak = minta('GET', '/lets-review').body;
    expect(acak.data).toHaveLength(8);
    acak.data.forEach(cekKartu);
    expect(acak.meta.lokasi_tersimpan).toBeNull();
  });

  it('U-11, U-12: info dan foto contoh', () => {
    expect(minta('GET', '/info').body.data).toEqual({
      data_diperbarui_pada: db.infoDiperbarui,
    });
    expect(minta('GET', '/foto/800').gambar).toContain('<svg');
    expect(minta('GET', '/foto/1').status).toBe(404);
  });
});

describe('akun', () => {
  it('U-21 + U-24: masuk lalu baca profil; kata sandi salah → KREDENSIAL_SALAH', () => {
    const masuk = minta('POST', '/masuk', {
      body: { email: AKUN_CONTOH.email, kata_sandi: AKUN_CONTOH.kataSandi },
    });
    expect(Object.keys(masuk.body.data).sort()).toEqual(['pengguna', 'token']);
    kunci(masuk.body.data.pengguna, 'Pengguna');
    const saya = minta('GET', '/saya', { token: masuk.body.data.token }).body.data;
    kunci(saya, 'Pengguna');
    cekFoto(saya.foto);
    expect(saya.lokasi_tersimpan).toEqual({ kecamatan_id: 15, nama: 'Tembalang' });
    const salah = minta('POST', '/masuk', { body: { email: AKUN_CONTOH.email, kata_sandi: 'x' } });
    expect(salah.status).toBe(401);
    expect(salah.body.galat.kode).toBe('KREDENSIAL_SALAH');
  });

  it('tanpa token → BELUM_MASUK; token tidak berlaku → SESI_BERAKHIR (endpoint login)', () => {
    expect(minta('GET', '/saya').body.galat.kode).toBe('BELUM_MASUK');
    expect(minta('GET', '/saya', { token: 'palsu' }).body.galat.kode).toBe('SESI_BERAKHIR');
    expect(minta('GET', '/kantor-pos/1', { token: 'palsu' }).status).toBe(200);
  });

  it('U-29: ganti kata sandi memberi token baru dan mengakhiri token lama', () => {
    const lama = tokenBudi();
    const ganti = minta('POST', '/saya/kata-sandi', {
      token: lama,
      body: { kata_sandi_lama: AKUN_CONTOH.kataSandi, kata_sandi_baru: 'sandiBaru99' },
    });
    expect(Object.keys(ganti.body.data)).toEqual(['token']);
    expect(minta('GET', '/saya', { token: lama }).body.galat.kode).toBe('SESI_BERAKHIR');
    expect(minta('GET', '/saya', { token: ganti.body.data.token }).status).toBe(200);
  });

  it('U-20: validasi 422 dengan rincian.isian; email terpakai 409', () => {
    const gagal = minta('POST', '/daftar', {
      body: { nama_tampilan: 'A', email: 'bukan-email', kata_sandi: 'pendek' },
    });
    expect(gagal.status).toBe(422);
    expect(gagal.body.galat.rincian.isian.map((i) => i.nama)).toEqual([
      'nama_tampilan',
      'email',
      'kata_sandi',
    ]);
    const terpakai = minta('POST', '/daftar', {
      body: { nama_tampilan: 'Budi Dua', email: AKUN_CONTOH.email, kata_sandi: 'sandiPanjang1' },
    });
    expect(terpakai.body.galat.kode).toBe('EMAIL_TERPAKAI');
    const baru = minta('POST', '/daftar', {
      body: {
        nama_tampilan: 'Nina Contoh',
        email: 'nina@example.com',
        kata_sandi: 'sandiPanjang1',
      },
    });
    expect(baru.status).toBe(201);
    kunci(baru.body.data.pengguna, 'Pengguna');
  });

  it('U-31, U-32, U-33: lokasi, ulasan saya (kantor tidak tersedia), favorit', () => {
    const token = tokenBudi();
    expect(
      minta('PUT', '/saya/lokasi-tersimpan', { token, body: { kecamatan_id: null } }).body.data,
    ).toEqual({ lokasi_tersimpan: null });
    const ulasan = minta('GET', '/saya/ulasan', { token }).body.data;
    expect(ulasan).toHaveLength(4);
    expect(ulasan.find((u) => u.id === 4003).kantor.tersedia).toBe(false);
    expect(ulasan.find((u) => u.id === 4002).disembunyikan.menunggu_tinjauan).toBe(true);
    const favorit = minta('GET', '/saya/favorit', { token }).body.data;
    expect(favorit).toHaveLength(3);
    const tidakTersedia = favorit.find((f) => f.id === db.idKantorTersembunyi);
    expect(tidakTersedia).toMatchObject({ tersedia: false, rating_rata: null, jumlah_ulasan: 0 });
  });
});

describe('ulasan dan laporan', () => {
  it('U-40: 201 Ulasan milik sendiri; ulasan kedua 409; foto saat kuota penuh 503', () => {
    const token = tokenSari();
    const belumDiulas = db.kantor.filter(
      (k) =>
        !k.disembunyikan_pada &&
        !db.ulasan.some((u) => u.pengguna_id === 8 && u.kantor_id === k.id),
    );
    const kantorId = belumDiulas[0].id;
    const buat = minta('POST', `/kantor-pos/${kantorId}/ulasan`, {
      token,
      body: { rating: '4', teks: 'Petugasnya sigap.' },
    });
    expect(buat.status).toBe(201);
    cekUlasan(buat.body.data);
    expect(buat.body.data.saya.milik_saya).toBe(true);
    const lagi = minta('POST', `/kantor-pos/${kantorId}/ulasan`, { token, body: { rating: 5 } });
    expect(lagi.status).toBe(409);
    expect(lagi.body.galat.kode).toBe('SUDAH_ADA');
    db.kuotaFotoPenuh = true;
    const lain = belumDiulas[1].id;
    const penuh = minta('POST', `/kantor-pos/${lain}/ulasan`, {
      token,
      body: { rating: 5, foto: [{ type: 'image/jpeg', size: 2000 }] },
    });
    expect(penuh.status).toBe(503);
    expect(penuh.body.galat.kode).toBe('KUOTA_FOTO_PENUH');
    expect(penuh.header['Retry-After']).toBe('3600');
  });

  it('U-42: menghapus ulasan yang sudah tidak ada tetap 204', () => {
    expect(minta('DELETE', '/ulasan/123456', { token: tokenBudi() }).status).toBe(204);
  });

  it('U-45: alasan tak dikenal 422; laporan kedua 409', () => {
    const token = tokenSari();

    const u = db.ulasan.find(
      (x) =>
        x.sumber === 'google_maps' &&
        !x.hilang_pada &&
        !db.laporanUlasan.some((l) => l.review_id === x.id && l.pengguna_id === 8),
    );

    expect(minta('POST', `/ulasan/${u.id}/laporan`, { token, body: { alasan: 'x' } }).status).toBe(
      422,
    );
    const satu = minta('POST', `/ulasan/${u.id}/laporan`, {
      token,
      body: { alasan: 'spam_promosi' },
    });
    expect(satu.status).toBe(201);
    expect(Object.keys(satu.body.data).sort()).toEqual(['alasan', 'dibuat_pada', 'id']);
    const dua = minta('POST', `/ulasan/${u.id}/laporan`, { token, body: { alasan: 'kata_kasar' } });
    expect(dua.body.galat.kode).toBe('SUDAH_ADA');
  });

  it('U-47: lima laporan per 24 jam, keenam 429 dengan Retry-After', () => {
    const token = tokenSari();
    const kirim = () =>
      minta('POST', '/laporan-saran', {
        token,
        body: { topik: 'saran_fitur', pesan: 'Mohon tambahkan mode gelap.' },
      });
    for (let i = 0; i < 5; i += 1) expect(kirim().status).toBe(201);
    const keenam = kirim();
    expect(keenam.status).toBe(429);
    expect(keenam.body.galat.kode).toBe('TERLALU_SERING');
    expect(keenam.header['Retry-After']).toBeDefined();
    jam += 25 * 60 * 60 * 1000;
    const besok = kirim();
    expect(besok.status).toBe(201);
    expect(besok.body.data.nomor_tiket).toMatch(/^#LS-\d{4}$/);
  });

  it('mode terlalu-sering: ulasan baru dan semua laporan langsung 429', () => {
    const token = tokenBudi();
    const ulasanLain = db.ulasan.find(
      (x) => x.sumber === 'google_maps' && x.kantor_id === 1 && !x.hilang_pada,
    );
    db.terlaluSering = true;
    [
      ['/kantor-pos/2/ulasan', { rating: 5 }],
      [`/ulasan/${ulasanLain.id}/laporan`, { alasan: 'spam_promosi' }],
      ['/kantor-pos/1/laporan', { jenis: 'jam_operasional' }],
      ['/laporan-saran', { topik: 'saran_fitur', pesan: 'Mohon tambahkan mode gelap.' }],
    ].forEach(([path, body]) => {
      const r = minta('POST', path, { token, body });
      expect(r.status).toBe(429);
      expect(r.body.galat.kode).toBe('TERLALU_SERING');
    });
  });
});

describe('notifikasi dan pesan', () => {
  it('U-51 → U-55 menandai dibaca → jumlah berkurang; pesan orang lain 404', () => {
    const token = tokenBudi();
    const awal = minta('GET', '/notifikasi/jumlah-belum-dibaca', { token }).body.data;
    expect(awal).toEqual({ jumlah: 2, jumlah_pesan: 1 });
    const daftar = minta('GET', '/pesan', { token }).body.data;
    expect(Object.keys(daftar[0]).sort()).toEqual(
      ['cuplikan', 'dibaca', 'dibuat_pada', 'id', 'judul', 'nomor_tiket', 'topik'].sort(),
    );
    const surat = minta('GET', `/pesan/${daftar[0].id}`, { token }).body.data;
    expect(Object.keys(surat.laporan).sort()).toEqual(
      ['dibuat_pada', 'nomor_tiket', 'pesan', 'topik'].sort(),
    );
    expect(minta('GET', '/notifikasi/jumlah-belum-dibaca', { token }).body.data).toEqual({
      jumlah: 1,
      jumlah_pesan: 0,
    });
    expect(minta('GET', `/pesan/${daftar[0].id}`, { token: tokenSari() }).status).toBe(404);
  });

  it('U-50: bentuk notifikasi dan tautan path internal', () => {
    const { body } = minta('GET', '/notifikasi?batas=5', { token: tokenBudi() });
    kunci(body.meta, 'meta');
    body.data.forEach((n) => {
      expect(Object.keys(n).sort()).toEqual(
        ['dibaca_pada', 'dibuat_pada', 'id', 'isi', 'jenis', 'tautan'].sort(),
      );
      expect(n.tautan.startsWith('/profil/')).toBe(true);
    });
  });
});

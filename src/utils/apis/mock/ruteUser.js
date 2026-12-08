import { ASPEK } from '@data/aspek';
import { BATAS_FREKUENSI } from '@data/batas';
import { KECAMATAN, cariKecamatan } from '@data/kecamatan';
import { ALASAN_LAPORAN_ULASAN, JENIS_LAPORAN_TEMPAT, TOPIK_LAPORAN_SARAN } from '@data/laporan';
import {
  G,
  POLA_EMAIL,
  angkaBatas,
  galat,
  halaman,
  lewatBatas,
  nomorTiket,
  potong,
  turunMenurut,
} from './bantu';
import {
  bentukFotoPengguna,
  bentukKartuLokasi,
  bentukPengguna,
  bentukSkorAspek,
  bentukUlasan,
  statistikKantor,
} from './bentuk';
import { BATAS_MINIMAL, TITIK_TENGAH, ringkasRating, skorAspek, ulasanTampil } from './db';

const KODE_ASPEK = new Set(ASPEK.map((a) => a.kode));
const KODE_ALASAN = new Set(ALASAN_LAPORAN_ULASAN.map((a) => a.kode));
const KODE_JENIS = new Set(JENIS_LAPORAN_TEMPAT.map((a) => a.kode));
const KODE_TOPIK = new Set(TOPIK_LAPORAN_SARAN.map((a) => a.kode));
const JENIS_GAMBAR = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAKS_FOTO_ULASAN = 5;
const MAKS_BERKAS = 10 * 1024 * 1024;

export const tokenUntuk = (p) => `contoh-user-${p.id}-v${p.versi_token}`;

const sekarangIso = (db) => new Date(db.jam()).toISOString();

const daftarKantorTampil = (db) => db.kantor.filter((k) => !k.disembunyikan_pada);

const semuaStatistik = (db) =>
  new Map(daftarKantorTampil(db).map((k) => [k.id, statistikKantor(db, k.id)]));

// Ulasan tampil yang punya teks, terbaru dulu (Recent Reviews)
const ulasanTerbaru = (db) =>
  ulasanTampil(db)
    .filter((u) => u.teks)
    .sort(turunMenurut('tanggal_ulasan'));

const cariKantor = (db, id) => {
  const k = db.kantor.find((x) => x.id === Number(id));
  if (!k) throw G.tidakDitemukan('Kantor pos tidak ditemukan.');
  if (k.disembunyikan_pada) throw G.tidakTersedia('Kantor pos ini tidak tersedia lagi.');
  return k;
};

const cariUlasanTampil = (db, id) => {
  const u = db.ulasan.find((x) => x.id === Number(id));
  if (!u) throw G.tidakDitemukan('Ulasan tidak ditemukan.');
  if (!ulasanTampil(db).includes(u)) throw G.tidakTersedia('Ulasan ini tidak tersedia lagi.');
  return u;
};

const parameterKecamatan = (query) => {
  const nilai = query.get('kecamatan');
  if (nilai === null || nilai === '') return null;
  const kec = cariKecamatan(nilai);
  if (!kec) throw G.tidakValid('Kecamatan tidak dikenal.');
  return kec.id;
};

const pilihan = (query, nama, boleh, bawaan) => {
  const nilai = query.get(nama);
  if (nilai === null || nilai === '') return bawaan;
  if (!boleh.includes(nilai)) throw G.tidakValid(`Nilai ${nama} tidak dikenal.`);
  return nilai;
};

const panjangTeks = (nilai) => (typeof nilai === 'string' ? nilai.trim().length : 0);

const periksaKataSandi = (kataSandi, email, nama = 'kata_sandi') => {
  if (typeof kataSandi !== 'string' || kataSandi.length < 8 || kataSandi.length > 72) {
    return [nama, 'Kata sandi 8–72 karakter.'];
  }
  if (email && kataSandi.toLowerCase() === String(email).toLowerCase()) {
    return [nama, 'Kata sandi tidak boleh sama dengan email.'];
  }
  return null;
};

const periksaFoto = (db, daftar) => {
  const berkas = daftar ?? [];
  if (berkas.length === 0) return;
  if (db.kuotaFotoPenuh) throw G.kuotaFotoPenuh();
  berkas.forEach((f) => {
    if (!JENIS_GAMBAR.has(f.type)) {
      throw galat(415, 'JENIS_BERKAS_DITOLAK', 'Foto harus JPEG, PNG, atau WebP.');
    }
    if (f.size > MAKS_BERKAS) {
      throw galat(413, 'BERKAS_TERLALU_BESAR', 'Ukuran foto maksimal 10 MB.');
    }
  });
};

const simpanFoto = (db, ulasanId, daftar) =>
  (daftar ?? []).map(() => {
    db.idBerikut.foto += 1;
    const id = db.idBerikut.foto;
    db.foto.set(id, { id, ulasan_id: ulasanId, warna: '#D9B98B' });
    return id;
  });

const svgContoh = (teks, warna) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="${warna}"/><text x="256" y="270" font-family="sans-serif" font-size="40" text-anchor="middle" fill="#3B2A1A">${teks}</text></svg>`;

// Statistik 16 kecamatan; ulasan kantor pos tersembunyi tidak dihitung
const statistikWilayah = (db) => {
  const tampil = ulasanTampil(db);
  return KECAMATAN.map((kec) => {
    const kantor = daftarKantorTampil(db).filter((k) => k.kecamatan_id === kec.id);
    const idKantor = new Set(kantor.map((k) => k.id));
    const ulasan = tampil.filter((u) => idKantor.has(u.kantor_id));
    const rating = ringkasRating(ulasan);
    return {
      kecamatan_id: kec.id,
      kode: kec.kode,
      nama: kec.nama,
      jumlah_kantor: kantor.length,
      jumlah_ulasan: ulasan.length,
      rating_rata: ulasan.length >= BATAS_MINIMAL ? rating.rating_rata : null,
      aspek: bentukSkorAspek(skorAspek(db, ulasan)),
    };
  });
};

// Kecamatan dengan ulasan tampil terbanyak yang lolos batas minimal; seri → id terkecil
const kecamatanTerbanyak = (db) => {
  const [teratas] = statistikWilayah(db)
    .filter((w) => w.jumlah_ulasan >= BATAS_MINIMAL)
    .sort((a, b) => b.jumlah_ulasan - a.jumlah_ulasan || a.kecamatan_id - b.kecamatan_id);
  return teratas ? { kecamatan_id: teratas.kecamatan_id } : null;
};

// Urutan : yang punya skor dulu menurut skor_urut, lalu "Data kurang" menurut jumlah
const urutRanking = (arah) => (a, b) => {
  const adaA = a.pilihan.skor !== null;
  const adaB = b.pilihan.skor !== null;
  if (adaA !== adaB) return adaA ? -1 : 1;
  if (!adaA) return b.pilihan.jumlah - a.pilihan.jumlah || a.kantor.id - b.kantor.id;
  const selisih = a.pilihan.skor_urut - b.pilihan.skor_urut;
  return (arah === 'terbaik' ? -selisih : selisih) || a.kantor.id - b.kantor.id;
};

export const RUTE_USER = [
  // ---------- 3. Data publik ----------
  {
    kode: 'U-01',
    method: 'GET',
    path: '/beranda',
    jalankan: ({ db, pengguna }) => {
      const statistik = semuaStatistik(db);
      const kantor = daftarKantorTampil(db);
      const terbaik = ASPEK.map(({ kode }) => ({
        aspek: kode,
        kantor_pos: kantor
          .map((k) => ({ k, a: statistik.get(k.id).aspek.find((x) => x.aspek === kode) }))
          .filter(({ a }) => a.skor !== null)
          .sort((x, y) => y.a.skor_urut - x.a.skor_urut || x.k.id - y.k.id)
          .slice(0, 6)
          .map(({ k }) =>
            bentukKartuLokasi(db, k, { aspek: kode, statistik: statistik.get(k.id) }),
          ),
      }));
      const terbaru = ulasanTerbaru(db);
      const { isi, meta } = halaman(terbaru, new URLSearchParams(), 6);
      return {
        data: {
          terbaik_per_aspek: terbaik,
          ulasan_terbaru: {
            daftar: isi.map((u) => bentukUlasan(db, u, pengguna?.id ?? null)),
            berikutnya: meta.berikutnya,
          },
          kecamatan_terbanyak: kecamatanTerbanyak(db),
        },
      };
    },
  },
  {
    kode: 'U-02',
    method: 'GET',
    path: '/ranking/:aspek',
    jalankan: ({ db, params, query }) => {
      if (!KODE_ASPEK.has(params.aspek)) throw G.tidakDitemukan('Aspek tidak dikenal.');
      const arah = pilihan(query, 'urut', ['terbaik', 'terburuk'], 'terbaik');
      const kecamatanId = parameterKecamatan(query);
      const statistik = semuaStatistik(db);
      const baris = daftarKantorTampil(db)
        .filter((k) => kecamatanId === null || k.kecamatan_id === kecamatanId)
        .map((k) => ({
          kantor: k,
          pilihan: statistik.get(k.id).aspek.find((a) => a.aspek === params.aspek),
        }))
        .sort(urutRanking(arah));
      const { isi, meta } = halaman(baris, query, 20);
      return {
        data: isi.map(({ kantor }) =>
          bentukKartuLokasi(db, kantor, {
            aspek: params.aspek,
            statistik: statistik.get(kantor.id),
          }),
        ),
        meta: { ...meta, jumlah_total: baris.length },
      };
    },
  },
  {
    kode: 'U-03',
    method: 'GET',
    path: '/ulasan/terbaru',
    jalankan: ({ db, query, pengguna }) => {
      const { isi, meta } = halaman(ulasanTerbaru(db), query, 6);
      return { data: isi.map((u) => bentukUlasan(db, u, pengguna?.id ?? null)), meta };
    },
  },
  {
    kode: 'U-05',
    method: 'GET',
    path: '/kantor-pos/ringkasan',
    jalankan: ({ db }) => {
      const statistik = semuaStatistik(db);
      return {
        data: daftarKantorTampil(db).map((k) => {
          const st = statistik.get(k.id);
          return {
            id: k.id,
            nama: k.nama,
            alamat: k.alamat,
            kecamatan_id: k.kecamatan_id,
            lat: k.lat,
            lng: k.lng,
            foto_url: k.foto_url,
            rating_rata: st.rating_rata,
            jumlah_ulasan: st.jumlah_ulasan,
            jam_operasional: k.jam_operasional,
            aspek: st.aspek,
          };
        }),
      };
    },
  },
  {
    kode: 'U-06',
    method: 'GET',
    path: '/kantor-pos/:id',
    jalankan: ({ db, params, pengguna }) => {
      const k = cariKantor(db, params.id);
      const st = statistikKantor(db, k.id);
      const milik = pengguna
        ? db.ulasan.find(
            (u) => u.sumber === 'web' && u.pengguna_id === pengguna.id && u.kantor_id === k.id,
          )
        : null;
      const favorit = pengguna
        ? db.favorit.some((f) => f.pengguna_id === pengguna.id && f.kantor_id === k.id)
        : false;
      return {
        data: {
          id: k.id,
          nama: k.nama,
          alamat: k.alamat,
          kelurahan: k.kelurahan,
          kode_pos: k.kode_pos,
          kecamatan_id: k.kecamatan_id,
          lat: k.lat,
          lng: k.lng,
          telepon: k.telepon,
          url_google_maps: k.url_google_maps,
          foto_url: k.foto_url,
          jam_operasional: k.jam_operasional,
          jam_operasional_teks: k.jam_operasional_teks,
          terakhir_discrape_pada: k.terakhir_discrape_pada,
          rating_rata: st.rating_rata,
          jumlah_ulasan: st.jumlah_ulasan,
          sebaran_bintang: st.sebaran_bintang,
          aspek: bentukSkorAspek(st.aspek),
          saya: {
            sudah_diulas: Boolean(milik),
            favorit,
            ulasan_saya: milik ? bentukUlasan(db, milik, pengguna.id) : null,
          },
        },
      };
    },
  },
  {
    kode: 'U-07',
    method: 'GET',
    path: '/kantor-pos/:id/ulasan',
    jalankan: ({ db, params, query, pengguna }) => {
      const k = cariKantor(db, params.id);
      const urut = pilihan(query, 'urut', ['terbaru', 'membantu'], 'terbaru');
      const sumber = pilihan(query, 'sumber', ['web', 'google'], null);
      const aspek = query.get('aspek') || null;
      if (aspek && !KODE_ASPEK.has(aspek)) throw G.tidakValid('Aspek tidak dikenal.');
      const saya = pengguna?.id ?? null;
      const tampil = new Set(ulasanTampil(db));
      // Ulasan web pemilik yang disembunyikan admin hanya terlihat oleh pemiliknya
      const terlihat = db.ulasan.filter(
        (u) =>
          u.kantor_id === k.id &&
          (tampil.has(u) || (saya !== null && u.pengguna_id === saya && !u.hilang_pada)),
      );
      const sesuai = terlihat
        .filter((u) => !sumber || u.sumber === (sumber === 'web' ? 'web' : 'google_maps'))
        .filter((u) => !aspek || u.aspek.some((a) => a.aspek === aspek))
        .sort(
          urut === 'membantu'
            ? (a, b) => b.membantu.size - a.membantu.size || turunMenurut('tanggal_ulasan')(a, b)
            : turunMenurut('tanggal_ulasan'),
        );
      const idSorot = query.get('sorot');
      let daftar = sesuai;
      let sorot = null;
      let sorotTersedia = null;
      if (idSorot) {
        sorot = terlihat.find((u) => u.id === Number(idSorot)) ?? null;
        sorotTersedia = Boolean(sorot);
        if (sorot) daftar = [sorot, ...sesuai.filter((u) => u !== sorot)];
      }
      const { isi, meta } = halaman(daftar, query, 10);
      return {
        data: isi.map((u) => bentukUlasan(db, u, saya, { disorot: u === sorot })),
        meta: { ...meta, sorot_tersedia: sorotTersedia },
      };
    },
  },
  {
    kode: 'U-08',
    method: 'GET',
    path: '/kecamatan',
    jalankan: () => ({
      data: KECAMATAN.map((k) => ({
        id: k.id,
        kode: k.kode,
        nama: k.nama,
        lat: TITIK_TENGAH[k.nama][0],
        lng: TITIK_TENGAH[k.nama][1],
      })),
    }),
  },
  {
    kode: 'U-09',
    method: 'GET',
    path: '/wilayah/statistik',
    jalankan: ({ db }) => ({ data: statistikWilayah(db) }),
  },
  {
    kode: 'U-10',
    method: 'GET',
    path: '/lets-review',
    jalankan: ({ db, query, pengguna }) => {
      const mode = pilihan(query, 'mode', ['acak', 'dekat'], 'acak');
      const batas = angkaBatas(query.get('batas'), 8, 8);
      if (mode === 'dekat' && !pengguna) throw G.belumMasuk();
      if (mode === 'dekat' && !pengguna.lokasi_kecamatan_id) {
        return { data: [], meta: { lokasi_tersimpan: false, semua_sudah_diulas: false } };
      }
      const sudah = new Set(
        pengguna
          ? db.ulasan
              .filter((u) => u.sumber === 'web' && u.pengguna_id === pengguna.id)
              .map((u) => u.kantor_id)
          : [],
      );
      const cakupan = daftarKantorTampil(db).filter(
        (k) => mode === 'acak' || k.kecamatan_id === pengguna.lokasi_kecamatan_id,
      );
      const calon = cakupan.filter((k) => !sudah.has(k.id));
      const diacak = [...calon].sort(() => Math.random() - 0.5).slice(0, batas);
      return {
        data: diacak.map((k) => bentukKartuLokasi(db, k)),
        meta: {
          lokasi_tersimpan: mode === 'dekat' ? true : null,
          semua_sudah_diulas: cakupan.length > 0 && calon.length === 0,
        },
      };
    },
  },
  {
    kode: 'U-11',
    method: 'GET',
    path: '/info',
    jalankan: ({ db }) => ({ data: { data_diperbarui_pada: db.infoDiperbarui } }),
  },
  {
    kode: 'U-12',
    method: 'GET',
    path: '/foto/:id',
    jalankan: ({ db, params }) => {
      const foto = db.foto.get(Number(params.id));
      if (!foto) throw G.tidakDitemukan('Foto tidak ditemukan.');
      return { gambar: svgContoh('Foto contoh', foto.warna) };
    },
  },
  {
    kode: 'U-13',
    method: 'GET',
    path: '/foto-profil/:penggunaId',
    jalankan: ({ db, params, query }) => {
      const p = db.pengguna.find((x) => x.id === Number(params.penggunaId));
      if (p?.foto_google && query.get('v') === 'google') {
        return { gambar: svgContoh(`Google ${bentukFotoPengguna(p).inisial}`, '#D7CFE6') };
      }
      if (!p || !p.foto_versi) throw G.tidakDitemukan('Foto tidak ditemukan.');
      return { gambar: svgContoh(bentukFotoPengguna(p).inisial, '#C9D6C2') };
    },
  },

  // ---------- 4. Akun user ----------
  {
    kode: 'U-20',
    method: 'POST',
    path: '/daftar',
    jalankan: ({ db, body }) => {
      if (db.terlaluSering) throw G.terlaluSering(900);
      const { nama_tampilan: nama, email, kata_sandi: kataSandi } = body ?? {};
      const salah = [];
      if (panjangTeks(nama) < 2 || panjangTeks(nama) > 50) {
        salah.push(['nama_tampilan', 'Nama tampilan 2–50 karakter.']);
      }
      if (typeof email !== 'string' || !POLA_EMAIL.test(email) || email.length > 254) {
        salah.push(['email', 'Email tidak valid.']);
      }
      const sandi = periksaKataSandi(kataSandi, email);
      if (sandi) salah.push(sandi);
      if (salah.length) throw G.validasi(salah);
      if (db.pengguna.some((p) => p.email.toLowerCase() === email.toLowerCase())) {
        throw galat(409, 'EMAIL_TERPAKAI', 'Email ini sudah terdaftar. Silakan masuk.');
      }
      db.idBerikut.pengguna += 1;
      const p = {
        id: db.idBerikut.pengguna,
        nama_tampilan: nama.trim(),
        email,
        kata_sandi: kataSandi,
        google: false,
        foto_versi: null,
        lokasi_kecamatan_id: null,
        versi_token: 0,
        dibuat_pada: sekarangIso(db),
      };
      db.pengguna.push(p);
      return { status: 201, data: { token: tokenUntuk(p), pengguna: bentukPengguna(db, p) } };
    },
  },
  {
    kode: 'U-21',
    method: 'POST',
    path: '/masuk',
    jalankan: ({ db, body }) => {
      if (db.terlaluSering) throw G.terlaluSering(900);
      const email = String(body?.email ?? '').toLowerCase();
      const p = db.pengguna.find((x) => x.email.toLowerCase() === email);
      if (!p || !p.kata_sandi || p.kata_sandi !== body?.kata_sandi) throw G.kredensialSalah();
      return { data: { token: tokenUntuk(p), pengguna: bentukPengguna(db, p) } };
    },
  },
  {
    kode: 'U-22',
    method: 'POST',
    path: '/masuk/google',
    jalankan: ({ db, body }) => {
      const idToken = body?.id_token;
      if (typeof idToken !== 'string' || idToken === '') {
        throw G.validasi([['id_token', 'Token Google wajib diisi.']]);
      }
      // Token contoh: "contoh-budi" = email Budi (akun kata sandi) → ditolak;
      // "contoh-sari" = akun Google Sari; token lain = akun Google baru.
      if (idToken === 'contoh-budi') {
        throw galat(
          409,
          'EMAIL_TERDAFTAR_KATA_SANDI',
          'Email ini sudah terdaftar dengan kata sandi. Masuk dengan kata sandi, lalu hubungkan Google dari halaman profil.',
        );
      }
      let p = idToken === 'contoh-sari' ? db.pengguna.find((x) => x.id === 8) : null;
      if (!p) {
        db.idBerikut.pengguna += 1;
        p = {
          id: db.idBerikut.pengguna,
          nama_tampilan: 'Pengguna Google Contoh',
          email: `google${db.idBerikut.pengguna}@example.com`,
          kata_sandi: null,
          google: true,
          foto_versi: null,
          lokasi_kecamatan_id: null,
          versi_token: 0,
          dibuat_pada: sekarangIso(db),
        };
        db.pengguna.push(p);
      }
      return { data: { token: tokenUntuk(p), pengguna: bentukPengguna(db, p) } };
    },
  },
  {
    kode: 'U-23',
    method: 'POST',
    path: '/keluar',
    jalankan: ({ wajibMasuk }) => {
      wajibMasuk();
      return { status: 204 };
    },
  },
  {
    kode: 'U-24',
    method: 'GET',
    path: '/saya',
    jalankan: ({ db, wajibMasuk }) => ({ data: bentukPengguna(db, wajibMasuk()) }),
  },
  {
    kode: 'U-25',
    method: 'PATCH',
    path: '/saya',
    jalankan: ({ db, body, wajibMasuk }) => {
      const p = wajibMasuk();
      const nama = body?.nama_tampilan;
      if (panjangTeks(nama) < 2 || panjangTeks(nama) > 50) {
        throw G.validasi([['nama_tampilan', 'Nama tampilan 2–50 karakter.']]);
      }
      p.nama_tampilan = nama.trim();
      return { data: bentukPengguna(db, p) };
    },
  },
  {
    kode: 'U-26',
    method: 'POST',
    path: '/saya/hapus',
    jalankan: ({ db, body, wajibMasuk }) => {
      const p = wajibMasuk();
      const sah = p.kata_sandi
        ? body?.kata_sandi === p.kata_sandi
        : typeof body?.id_token === 'string' && body.id_token !== '';
      if (!sah) throw G.kredensialSalah();
      const ulasanMilik = new Set(db.ulasan.filter((u) => u.pengguna_id === p.id).map((u) => u.id));
      db.ulasan = db.ulasan.filter((u) => !ulasanMilik.has(u.id));
      db.ulasan.forEach((u) => u.membantu.delete(p.id));
      db.favorit = db.favorit.filter((f) => f.pengguna_id !== p.id);
      db.notifikasi = db.notifikasi.filter((n) => n.pengguna_id !== p.id);
      db.laporanSaran = db.laporanSaran.filter((l) => l.pengguna_id !== p.id);
      db.pengguna = db.pengguna.filter((x) => x.id !== p.id);
      return { status: 204 };
    },
  },
  {
    kode: 'U-27',
    method: 'PUT',
    path: '/saya/foto-profil',
    jalankan: ({ db, body, wajibMasuk }) => {
      const p = wajibMasuk();
      const berkas = body?.foto?.[0] ?? null;
      if (!berkas) throw G.validasi([['foto', 'Pilih satu berkas foto.']]);
      periksaFoto(db, [berkas]);
      p.foto_versi = Math.floor(db.jam() / 1000);
      return { data: { foto: bentukFotoPengguna(p) } };
    },
  },
  {
    kode: 'U-28',
    method: 'DELETE',
    path: '/saya/foto-profil',
    jalankan: ({ wajibMasuk }) => {
      wajibMasuk().foto_versi = null;
      return { status: 204 };
    },
  },
  {
    kode: 'U-29',
    method: 'POST',
    path: '/saya/kata-sandi',
    jalankan: ({ body, wajibMasuk }) => {
      const p = wajibMasuk();
      if (!p.kata_sandi) {
        throw G.validasi([['kata_sandi_lama', 'Akun ini masuk dengan Google, tanpa kata sandi.']]);
      }
      if (body?.kata_sandi_lama !== p.kata_sandi) throw G.kredensialSalah();
      const sandi = periksaKataSandi(body?.kata_sandi_baru, p.email, 'kata_sandi_baru');
      if (sandi) throw G.validasi([sandi]);
      p.kata_sandi = body.kata_sandi_baru;
      p.versi_token += 1;
      return { data: { token: tokenUntuk(p) } };
    },
  },
  {
    kode: 'U-30',
    method: 'POST',
    path: '/saya/google',
    jalankan: ({ db, body, wajibMasuk }) => {
      const p = wajibMasuk();
      if (typeof body?.id_token !== 'string' || body.id_token === '') {
        throw G.validasi([['id_token', 'Token Google wajib diisi.']]);
      }
      if (body.id_token === 'contoh-sari' && p.id !== 8) {
        throw G.sudahAda('Akun Google ini sudah dipakai akun PosSemar lain.');
      }
      p.google = true;
      return { data: bentukPengguna(db, p) };
    },
  },
  {
    kode: 'U-31',
    method: 'PUT',
    path: '/saya/lokasi-tersimpan',
    jalankan: ({ body, wajibMasuk }) => {
      const p = wajibMasuk();
      const id = body?.kecamatan_id ?? null;
      const kec = id === null ? null : cariKecamatan(id);
      if (id !== null && !kec) throw G.validasi([['kecamatan_id', 'Kecamatan tidak dikenal.']]);
      p.lokasi_kecamatan_id = kec?.id ?? null;
      return {
        data: { lokasi_tersimpan: kec ? { kecamatan_id: kec.id, nama: kec.nama } : null },
      };
    },
  },
  {
    kode: 'U-32',
    method: 'GET',
    path: '/saya/ulasan',
    jalankan: ({ db, query, wajibMasuk }) => {
      const p = wajibMasuk();
      const milik = db.ulasan
        .filter((u) => u.sumber === 'web' && u.pengguna_id === p.id)
        .sort(turunMenurut('tanggal_ulasan'));
      const { isi, meta } = halaman(milik, query, 20);
      return {
        data: isi.map((u) => {
          const k = db.kantor.find((x) => x.id === u.kantor_id);
          return {
            id: u.id,
            kantor: { id: k.id, nama: k.nama, tersedia: !k.disembunyikan_pada },
            rating: u.rating,
            teks: u.teks,
            tanggal_ulasan: u.tanggal_ulasan,
            jumlah_foto: u.foto.length,
            disembunyikan: u.disembunyikan_admin_pada
              ? {
                  alasan: u.alasan_disembunyikan,
                  menunggu_tinjauan: Boolean(u.diedit_setelah_disembunyikan_pada),
                }
              : null,
          };
        }),
        meta,
      };
    },
  },
  {
    kode: 'U-33',
    method: 'GET',
    path: '/saya/favorit',
    jalankan: ({ db, query, wajibMasuk }) => {
      const p = wajibMasuk();
      const milik = db.favorit
        .filter((f) => f.pengguna_id === p.id)
        .sort(turunMenurut('dibuat_pada'));
      const { isi, meta } = halaman(milik, query, 20);
      return {
        data: isi.map((f) => {
          const k = db.kantor.find((x) => x.id === f.kantor_id);
          const tersedia = !k.disembunyikan_pada;
          const kartu = tersedia
            ? bentukKartuLokasi(db, k)
            : {
                id: k.id,
                nama: k.nama,
                kecamatan_id: k.kecamatan_id,
                foto_url: null,
                rating_rata: null,
                jumlah_ulasan: 0,
                skor_aspek: null,
              };
          return { ...kartu, tersedia, difavoritkan_pada: f.dibuat_pada };
        }),
        meta,
      };
    },
  },
  {
    kode: 'U-34',
    method: 'POST',
    path: '/saya/favorit/:kantorId',
    jalankan: ({ db, params, wajibMasuk }) => {
      const p = wajibMasuk();
      const k = cariKantor(db, params.kantorId);
      if (!db.favorit.some((f) => f.pengguna_id === p.id && f.kantor_id === k.id)) {
        db.favorit.push({ pengguna_id: p.id, kantor_id: k.id, dibuat_pada: sekarangIso(db) });
      }
      return { status: 204 };
    },
  },
  {
    kode: 'U-35',
    method: 'DELETE',
    path: '/saya/favorit/:kantorId',
    jalankan: ({ db, params, wajibMasuk }) => {
      const p = wajibMasuk();
      db.favorit = db.favorit.filter(
        (f) => !(f.pengguna_id === p.id && f.kantor_id === Number(params.kantorId)),
      );
      return { status: 204 };
    },
  },

  // ---------- 5. Ulasan, membantu, laporan ----------
  {
    kode: 'U-40',
    method: 'POST',
    path: '/kantor-pos/:id/ulasan',
    jalankan: ({ db, params, body, wajibMasuk }) => {
      const p = wajibMasuk();
      const k = cariKantor(db, params.id);
      if (
        db.ulasan.some((u) => u.sumber === 'web' && u.pengguna_id === p.id && u.kantor_id === k.id)
      ) {
        throw G.sudahAda('Kamu sudah punya ulasan di sini.');
      }
      const ulasanWeb = db.ulasan.filter((u) => u.dibuat_pada);
      if (lewatBatas(db, ulasanWeb, p.id, BATAS_FREKUENSI.ulasanBaru)) throw G.terlaluSering();
      const rating = Number(body?.rating);
      const teks = typeof body?.teks === 'string' ? body.teks.trim() : '';
      const foto = body?.foto ?? [];
      const salah = [];
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        salah.push(['rating', 'Pilih 1–5 bintang.']);
      }
      if (teks.length > 5000) salah.push(['teks', 'Teks maksimal 5000 karakter.']);
      if (foto.length > MAKS_FOTO_ULASAN) salah.push(['foto', 'Maksimal 5 foto.']);
      if (salah.length) throw G.validasi(salah);
      periksaFoto(db, foto);
      db.idBerikut.ulasan += 1;
      const id = db.idBerikut.ulasan;
      const waktu = sekarangIso(db);
      const u = {
        id,
        kantor_id: k.id,
        pengguna_id: p.id,
        sumber: 'web',
        rating,
        teks: teks || null,
        tanggal_ulasan: waktu,
        dibuat_pada: waktu,
        nama_penulis: null,
        foto: simpanFoto(db, id, foto),
        hilang_pada: null,
        disembunyikan_admin_pada: null,
        alasan_disembunyikan: null,
        diedit_setelah_disembunyikan_pada: null,
        aspek: [],
        membantu: new Set(),
      };
      db.ulasan.push(u);
      return { status: 201, data: bentukUlasan(db, u, p.id) };
    },
  },
  {
    kode: 'U-41',
    method: 'PATCH',
    path: '/ulasan/:id',
    jalankan: ({ db, params, body, wajibMasuk }) => {
      const p = wajibMasuk();
      const u = db.ulasan.find((x) => x.id === Number(params.id));
      if (!u) throw G.tidakDitemukan('Ulasan tidak ditemukan.');
      if (u.pengguna_id !== p.id) throw G.aksesDitolak('Ini bukan ulasan Anda.');
      cariKantor(db, u.kantor_id);
      const rating = body?.rating === undefined ? u.rating : Number(body.rating);
      const teks = body?.teks === undefined ? (u.teks ?? '') : String(body.teks).trim();
      const hapus = new Set((body?.foto_hapus ?? []).map(Number));
      const baru = body?.foto ?? [];
      const sisa = u.foto.filter((id) => !hapus.has(id));
      const salah = [];
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        salah.push(['rating', 'Pilih 1–5 bintang.']);
      }
      if (teks.length > 5000) salah.push(['teks', 'Teks maksimal 5000 karakter.']);
      if (sisa.length + baru.length > MAKS_FOTO_ULASAN) salah.push(['foto', 'Maksimal 5 foto.']);
      if (salah.length) throw G.validasi(salah);
      periksaFoto(db, baru);
      hapus.forEach((id) => db.foto.delete(id));
      u.rating = rating;
      u.teks = teks || null;
      u.foto = [...sisa, ...simpanFoto(db, u.id, baru)];
      u.aspek = [];
      if (u.disembunyikan_admin_pada) u.diedit_setelah_disembunyikan_pada = sekarangIso(db);
      return { data: bentukUlasan(db, u, p.id) };
    },
  },
  {
    kode: 'U-42',
    method: 'DELETE',
    path: '/ulasan/:id',
    jalankan: ({ db, params, wajibMasuk }) => {
      const p = wajibMasuk();
      const id = Number(params.id);
      const u = db.ulasan.find((x) => x.id === id);
      if (!u) return { status: 204 };
      if (u.pengguna_id !== p.id) throw G.aksesDitolak('Ini bukan ulasan Anda.');
      u.foto.forEach((f) => db.foto.delete(f));
      db.ulasan = db.ulasan.filter((x) => x.id !== id);
      db.laporanUlasan = db.laporanUlasan.filter((l) => l.review_id !== id);
      db.notifikasi = db.notifikasi.filter(
        (n) => !(n.sasaran_jenis === 'review' && n.sasaran_id === id),
      );
      return { status: 204 };
    },
  },
  {
    kode: 'U-43',
    method: 'POST',
    path: '/ulasan/:id/membantu',
    jalankan: ({ db, params, wajibMasuk }) => {
      const p = wajibMasuk();
      const u = cariUlasanTampil(db, params.id);
      if (u.pengguna_id === p.id) throw G.aksesDitolak('Tidak bisa menandai ulasan sendiri.');
      u.membantu.add(p.id);
      return { status: 204 };
    },
  },
  {
    kode: 'U-44',
    method: 'DELETE',
    path: '/ulasan/:id/membantu',
    jalankan: ({ db, params, wajibMasuk }) => {
      const p = wajibMasuk();
      db.ulasan.find((x) => x.id === Number(params.id))?.membantu.delete(p.id);
      return { status: 204 };
    },
  },
  {
    kode: 'U-45',
    method: 'POST',
    path: '/ulasan/:id/laporan',
    jalankan: ({ db, params, body, wajibMasuk }) => {
      const p = wajibMasuk();
      if (!KODE_ALASAN.has(body?.alasan)) throw G.validasi([['alasan', 'Pilih alasan laporan.']]);
      const u = cariUlasanTampil(db, params.id);
      if (u.pengguna_id === p.id) throw G.aksesDitolak('Tidak bisa melaporkan ulasan sendiri.');
      if (db.laporanUlasan.some((l) => l.pengguna_id === p.id && l.review_id === u.id)) {
        throw G.sudahAda('Anda sudah melaporkan ulasan ini.');
      }
      if (lewatBatas(db, db.laporanUlasan, p.id, BATAS_FREKUENSI.laporanUlasan)) {
        throw G.terlaluSering();
      }
      db.idBerikut.laporan += 1;
      const laporan = {
        id: db.idBerikut.laporan,
        pengguna_id: p.id,
        review_id: u.id,
        alasan: body.alasan,
        dibuat_pada: sekarangIso(db),
      };
      db.laporanUlasan.push(laporan);
      return {
        status: 201,
        data: { id: laporan.id, alasan: laporan.alasan, dibuat_pada: laporan.dibuat_pada },
      };
    },
  },
  {
    kode: 'U-46',
    method: 'POST',
    path: '/kantor-pos/:id/laporan',
    jalankan: ({ db, params, body, wajibMasuk }) => {
      const p = wajibMasuk();
      const k = cariKantor(db, params.id);
      const salah = [];
      if (!KODE_JENIS.has(body?.jenis)) salah.push(['jenis', 'Pilih jenis laporan.']);
      if (body?.isi && String(body.isi).length > 500) salah.push(['isi', 'Maksimal 500 karakter.']);
      if (salah.length) throw G.validasi(salah);
      if (lewatBatas(db, db.laporanTempat, p.id, BATAS_FREKUENSI.laporanTempat)) {
        throw G.terlaluSering();
      }
      db.idBerikut.laporan += 1;
      const laporan = {
        id: db.idBerikut.laporan,
        pengguna_id: p.id,
        kantor_id: k.id,
        jenis: body.jenis,
        isi: body.isi ? String(body.isi).trim() : null,
        dibuat_pada: sekarangIso(db),
      };
      db.laporanTempat.push(laporan);
      return {
        status: 201,
        data: { id: laporan.id, jenis: laporan.jenis, dibuat_pada: laporan.dibuat_pada },
      };
    },
  },
  {
    kode: 'U-47',
    method: 'POST',
    path: '/laporan-saran',
    jalankan: ({ db, body, wajibMasuk }) => {
      const p = wajibMasuk();
      const pesan = typeof body?.pesan === 'string' ? body.pesan.trim() : '';
      const salah = [];
      if (!KODE_TOPIK.has(body?.topik)) salah.push(['topik', 'Pilih topik.']);
      if (pesan.length < 10 || pesan.length > 2000)
        salah.push(['pesan', 'Pesan 10–2000 karakter.']);
      if (salah.length) throw G.validasi(salah);
      if (lewatBatas(db, db.laporanSaran, p.id, BATAS_FREKUENSI.laporanSaran)) {
        throw G.terlaluSering();
      }
      db.idBerikut.laporan += 1;
      const laporan = {
        id: db.idBerikut.laporan,
        pengguna_id: p.id,
        topik: body.topik,
        pesan,
        dibuat_pada: sekarangIso(db),
      };
      db.laporanSaran.push(laporan);
      return {
        status: 201,
        data: {
          id: laporan.id,
          nomor_tiket: nomorTiket(laporan.id),
          topik: laporan.topik,
          dibuat_pada: laporan.dibuat_pada,
        },
      };
    },
  },

  // ---------- 6. Notifikasi dan Pesan diterima ----------
  {
    kode: 'U-50',
    method: 'GET',
    path: '/notifikasi',
    jalankan: ({ db, query, wajibMasuk }) => {
      const p = wajibMasuk();
      const belum = query.get('belum_dibaca') === '1';
      const milik = db.notifikasi
        .filter((n) => n.pengguna_id === p.id && (!belum || !n.dibaca_pada))
        .sort(turunMenurut('dibuat_pada'));
      const { isi, meta } = halaman(milik, query, 20);
      return {
        data: isi.map(({ id, jenis, isi: teks, tautan, dibaca_pada, dibuat_pada }) => ({
          id,
          jenis,
          isi: teks,
          tautan,
          dibaca_pada,
          dibuat_pada,
        })),
        meta,
      };
    },
  },
  {
    kode: 'U-51',
    method: 'GET',
    path: '/notifikasi/jumlah-belum-dibaca',
    jalankan: ({ db, wajibMasuk }) => {
      const p = wajibMasuk();
      const belum = db.notifikasi.filter((n) => n.pengguna_id === p.id && !n.dibaca_pada);
      return {
        data: {
          jumlah: belum.length,
          jumlah_pesan: belum.filter((n) => n.jenis === 'balasan_laporan').length,
        },
      };
    },
  },
  {
    kode: 'U-53',
    method: 'POST',
    path: '/notifikasi/dibaca-semua',
    jalankan: ({ db, wajibMasuk }) => {
      const p = wajibMasuk();
      const waktu = sekarangIso(db);
      db.notifikasi.forEach((n) => {
        if (n.pengguna_id === p.id && !n.dibaca_pada) n.dibaca_pada = waktu;
      });
      return { status: 204 };
    },
  },
  {
    kode: 'U-52',
    method: 'POST',
    path: '/notifikasi/:id/dibaca',
    jalankan: ({ db, params, wajibMasuk }) => {
      const p = wajibMasuk();
      const n = db.notifikasi.find((x) => x.id === Number(params.id) && x.pengguna_id === p.id);
      if (!n) throw G.tidakDitemukan('Notifikasi tidak ditemukan.');
      if (!n.dibaca_pada) n.dibaca_pada = sekarangIso(db);
      return { status: 204 };
    },
  },
  {
    kode: 'U-54',
    method: 'GET',
    path: '/pesan',
    jalankan: ({ db, query, wajibMasuk }) => {
      const p = wajibMasuk();
      const laporanSaya = new Map(
        db.laporanSaran.filter((l) => l.pengguna_id === p.id).map((l) => [l.id, l]),
      );
      const daftar = db.balasan
        .filter((b) => laporanSaya.has(b.laporan_saran_id))
        .sort(turunMenurut('dibuat_pada'));
      const { isi, meta } = halaman(daftar, query, 20);
      return {
        data: isi.map((b) => {
          const laporan = laporanSaya.get(b.laporan_saran_id);
          const notif = db.notifikasi.find(
            (n) => n.sasaran_jenis === 'balasan_laporan' && n.sasaran_id === b.id,
          );
          return {
            id: b.id,
            judul: b.judul,
            cuplikan: potong(b.isi.replace(/\s+/g, ' '), 120),
            topik: laporan.topik,
            nomor_tiket: nomorTiket(laporan.id),
            dibuat_pada: b.dibuat_pada,
            dibaca: !notif || Boolean(notif.dibaca_pada),
          };
        }),
        meta,
      };
    },
  },
  {
    kode: 'U-55',
    method: 'GET',
    path: '/pesan/:balasanId',
    jalankan: ({ db, params, wajibMasuk }) => {
      const p = wajibMasuk();
      const b = db.balasan.find((x) => x.id === Number(params.balasanId));
      const laporan = b && db.laporanSaran.find((l) => l.id === b.laporan_saran_id);
      if (!b || !laporan || laporan.pengguna_id !== p.id) {
        throw G.tidakDitemukan('Pesan tidak ditemukan.');
      }
      const notif = db.notifikasi.find(
        (n) => n.sasaran_jenis === 'balasan_laporan' && n.sasaran_id === b.id,
      );
      if (notif && !notif.dibaca_pada) notif.dibaca_pada = sekarangIso(db);
      return {
        data: {
          id: b.id,
          judul: b.judul,
          isi: b.isi,
          dibuat_pada: b.dibuat_pada,
          laporan: {
            nomor_tiket: nomorTiket(laporan.id),
            topik: laporan.topik,
            pesan: laporan.pesan,
            dibuat_pada: laporan.dibuat_pada,
          },
        },
      };
    },
  },
];

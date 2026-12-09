import { ASPEK } from '@data/aspek';
import { KECAMATAN } from '@data/kecamatan';
import { isiAdmin } from './dbAdmin';

const HARI_MS = 24 * 60 * 60 * 1000;

// Acakan berbenih (mulberry32): hasil sama setiap kali dibuat
const buatAcak = (benih) => {
  let a = benih >>> 0;
  const acak = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  acak.bulat = (min, maks) => min + Math.floor(acak() * (maks - min + 1));
  acak.pilih = (daftar) => daftar[Math.floor(acak() * daftar.length)];
  return acak;
};

// Titik tengah kecamatan (data_awal/titik-tengah-kecamatan.csv, turunan OSM)
export const TITIK_TENGAH = Object.freeze({
  Banyumanik: [-7.072206, 110.420579],
  Candisari: [-7.015695, 110.427643],
  Gajahmungkur: [-7.012914, 110.405399],
  Gayamsari: [-6.990596, 110.446346],
  Genuk: [-6.962447, 110.476613],
  Gunungpati: [-7.06491, 110.375777],
  Mijen: [-7.052113, 110.318448],
  Ngaliyan: [-6.999308, 110.32418],
  Pedurungan: [-7.001725, 110.473901],
  'Semarang Barat': [-6.977154, 110.383633],
  'Semarang Selatan': [-6.998662, 110.428709],
  'Semarang Tengah': [-6.980257, 110.420821],
  'Semarang Timur': [-6.972577, 110.437014],
  'Semarang Utara': [-6.958555, 110.415975],
  Tembalang: [-7.048726, 110.460983],
  Tugu: [-6.961334, 110.324047],
});

// Jumlah kantor pos contoh per kecamatan (urut id kecamatan). Empat kecamatan sengaja
// berdata sedikit (Data kurang): Gajahmungkur, Mijen, Semarang Selatan, Tugu.
const JUMLAH_KANTOR = [3, 2, 1, 2, 3, 3, 1, 3, 4, 3, 1, 3, 3, 2, 4, 1];
const KECAMATAN_DATA_KURANG = new Set([3, 7, 11, 16]);

const KALIMAT = Object.freeze({
  pelayanan_petugas_staf: [
    'Petugas loketnya ramah dan sabar menjelaskan.',
    'Petugasnya kurang ramah saat ditanya.',
    'Petugas melayani seperlunya.',
  ],
  waktu_tunggu_antrean: [
    'Antrean cepat, tidak sampai sepuluh menit.',
    'Antre lama sekali, hampir satu jam.',
    'Antrean lumayan, tergantung jam datang.',
  ],
  pengiriman_kurir: [
    'Paket sampai tepat waktu dan rapi.',
    'Kiriman terlambat beberapa hari.',
    'Pengiriman sesuai perkiraan.',
  ],
  lokasi_aksesibilitas: [
    'Lokasinya mudah dicari di pinggir jalan besar.',
    'Lokasinya agak tersembunyi dan sulit dicari.',
    'Lokasinya dekat pertigaan.',
  ],
  fasilitas_parkir: [
    'Parkir motor luas dan aman.',
    'Parkirnya sempit, mobil susah masuk.',
    'Parkir cukup untuk beberapa motor.',
  ],
  lingkungan_gedung_fasilitas_fisik: [
    'Ruang tunggunya bersih dan sejuk.',
    'Ruangannya panas dan kursinya kurang.',
    'Gedungnya sederhana.',
  ],
  jam_operasional: [
    'Buka sampai sore, pas untuk pulang kerja.',
    'Tutup lebih awal dari jam yang tertulis.',
    'Jam bukanya standar hari kerja.',
  ],
  layanan_keuangan_nonlogistik: [
    'Bayar tagihan di sini lancar.',
    'Layanan pembayaran sering gangguan sistem.',
    'Bisa bayar beberapa jenis tagihan.',
  ],
  layanan_kontak_pengaduan: [
    'Pengaduan lewat telepon cepat ditanggapi.',
    'Telepon kantornya tidak pernah diangkat.',
    'Ada nomor pengaduan di papan informasi.',
  ],
  tarif_biaya_admin: [
    'Tarifnya wajar dan jelas.',
    'Biaya adminnya terasa mahal.',
    'Tarifnya sama dengan tempat lain.',
  ],
  lainnya: ['Secara umum menyenangkan.', 'Secara umum mengecewakan.', 'Biasa saja.'],
});

const URUT_SENTIMEN = ['positive', 'negative', 'neutral'];

const PENGULAS_GOOGLE = [
  'Andi P.',
  'Rina K.',
  'Joko S.',
  'Maya A.',
  'Teguh W.',
  'Lina H.',
  'Bayu R.',
  'Sinta N.',
  'Agus T.',
  'Fitri Y.',
  'Dodi M.',
  'Wulan C.',
];

const iso = (ms) => new Date(ms).toISOString();

const sentimenDariRating = (acak, rating) => {
  const r = acak();
  if (rating >= 4) return r < 0.8 ? 'positive' : r < 0.9 ? 'neutral' : 'negative';
  if (rating <= 2) return r < 0.8 ? 'negative' : r < 0.9 ? 'neutral' : 'positive';
  return r < 0.4 ? 'neutral' : r < 0.7 ? 'negative' : 'positive';
};

const ratingAcak = (acak, condong) => {
  const r = acak() + condong;
  if (r > 1.15) return 5;
  if (r > 0.8) return 4;
  if (r > 0.55) return 3;
  if (r > 0.35) return 2;
  return 1;
};

const buatJam = (acak) => {
  const hariKerja = [['08:00', acak() < 0.5 ? '15:00' : '16:00']];
  return {
    senin: hariKerja,
    selasa: hariKerja,
    rabu: hariKerja,
    kamis: hariKerja,
    jumat: [
      ['08:00', '11:00'],
      ['13:00', '15:00'],
    ],
    sabtu: acak() < 0.6 ? [['08:00', '12:00']] : [],
    minggu: [],
  };
};

const NAMA_HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const KUNCI_HARI = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu'];

const jamKeTeks = (jam) =>
  KUNCI_HARI.map((kunci, i) => ({
    hari: NAMA_HARI[i],
    jam:
      jam[kunci].length === 0
        ? 'Tutup'
        : jam[kunci].map(([a, b]) => `${a.replace(':', '.')}–${b.replace(':', '.')}`).join(', '),
  }));

export const AKUN_CONTOH = Object.freeze({
  email: 'budi@example.com',
  kataSandi: 'contoh123',
});

// `jam` = waktu saat ini untuk data baru dan batas frekuensi (bisa diganti di tes)
export const buatDb = ({ sekarang = Date.now(), jam = () => Date.now() } = {}) => {
  const acak = buatAcak(20261202);
  const db = {
    sekarang,
    jam,
    kantor: [],
    ulasan: [],
    foto: new Map(),
    pengguna: [],
    favorit: [],
    laporanUlasan: [],
    laporanTempat: [],
    laporanSaran: [],
    balasan: [],
    notifikasi: [],
    idBerikut: { ulasan: 5000, foto: 900, pengguna: 100, laporan: 300, notifikasi: 200 },
    infoDiperbarui: iso(sekarang - 12 * HARI_MS),
    kuotaFotoPenuh: false,
    terlaluSering: false,
  };

  // Pengguna web contoh. Budi (7) = akun kata sandi; Sari (8) = akun Google saja.
  const pengguna = (id, nama, email, lain = {}) => ({
    id,
    nama_tampilan: nama,
    email,
    kata_sandi: null,
    google: false,
    foto_versi: null,
    lokasi_kecamatan_id: null,
    versi_token: 0,
    dibuat_pada: iso(sekarang - (200 + id) * HARI_MS),
    ...lain,
  });
  db.pengguna.push(
    pengguna(7, 'Budi Santoso', AKUN_CONTOH.email, {
      kata_sandi: AKUN_CONTOH.kataSandi,
      foto_versi: 1764311000,
      lokasi_kecamatan_id: 15,
    }),
    pengguna(8, 'Sari Wulandari', 'sari@example.com', { google: true, foto_google: true }),
    pengguna(9, 'dimas_s', 'dimas@example.com', { kata_sandi: 'contoh123' }),
    pengguna(10, 'ayu.permata', 'ayu@example.com', { kata_sandi: 'contoh123' }),
    pengguna(11, 'teguh88', 'teguh@example.com', { kata_sandi: 'contoh123' }),
    pengguna(12, 'laraspw', 'laras@example.com', { kata_sandi: 'contoh123' }),
  );
  const penulisWeb = [8, 9, 10, 11, 12];

  // Kantor pos contoh
  let idKantor = 1;
  KECAMATAN.forEach((kec, i) => {
    const [lat0, lng0] = TITIK_TENGAH[kec.nama];
    for (let n = 1; n <= JUMLAH_KANTOR[i]; n += 1) {
      const jamTerbaca = acak() > 0.1;
      const jam = buatJam(acak);
      db.kantor.push({
        id: idKantor,
        nama: `Kantor Pos Contoh ${kec.nama} ${n}`,
        alamat: `Jl. Contoh ${kec.nama} No. ${n * 7}`,
        kelurahan: null,
        kecamatan_id: kec.id,
        kode_pos: `50${String(100 + kec.id * 10 + n)}`,
        telepon: acak() < 0.7 ? `(024) 555-${String(1000 + idKantor)}` : null,
        url_google_maps: null,
        lat: Number((lat0 + (acak() - 0.5) * 0.02).toFixed(6)),
        lng: Number((lng0 + (acak() - 0.5) * 0.02).toFixed(6)),
        jam_operasional: jamTerbaca ? jam : null,
        jam_operasional_teks: jamKeTeks(jam),
        foto_url: null,
        terakhir_discrape_pada: iso(sekarang - 12 * HARI_MS),
        disembunyikan_pada: null,
        condong: acak() * 0.6 - 0.2,
      });
      idKantor += 1;
    }
  });
  // Satu kantor pos disembunyikan admin (404 TIDAK_TERSEDIA di sisi user)
  const tersembunyi = db.kantor.find((k) => k.kecamatan_id === 9 && k.nama.endsWith(' 4'));
  tersembunyi.disembunyikan_pada = iso(sekarang - 20 * HARI_MS);
  db.idKantorTersembunyi = tersembunyi.id;

  // Ulasan contoh
  let idUlasan = 1;
  const kodeAspek = [...ASPEK.map((a) => a.kode), 'lainnya'];
  db.kantor.forEach((k) => {
    const jumlah = KECAMATAN_DATA_KURANG.has(k.kecamatan_id) ? 3 : acak.bulat(10, 36);
    for (let n = 0; n < jumlah; n += 1) {
      const web = acak() < 0.25;
      const rating = ratingAcak(acak, k.condong);
      const tanpaTeks = !web && acak() < 0.15;
      const jumlahAspek = tanpaTeks ? 0 : acak.bulat(1, 3);
      const aspek = [];
      while (aspek.length < jumlahAspek) {
        const kode = acak() < 0.05 ? 'lainnya' : acak.pilih(kodeAspek.slice(0, 10));
        if (!aspek.some((a) => a.aspek === kode)) {
          aspek.push({ aspek: kode, sentimen: sentimenDariRating(acak, rating) });
        }
      }
      const teks = tanpaTeks
        ? null
        : aspek.map((a) => KALIMAT[a.aspek][URUT_SENTIMEN.indexOf(a.sentimen)]).join(' ');
      const umurHari = Math.floor(acak() ** 1.6 * 540);
      db.ulasan.push({
        id: idUlasan,
        kantor_id: k.id,
        pengguna_id: web ? acak.pilih(penulisWeb) : null,
        sumber: web ? 'web' : 'google_maps',
        rating,
        teks,
        tanggal_ulasan: iso(sekarang - umurHari * HARI_MS - acak.bulat(0, 86399) * 1000),
        nama_penulis: web ? null : acak.pilih(PENGULAS_GOOGLE),
        foto: [],
        hilang_pada: !web && acak() < 0.02 ? iso(sekarang - 12 * HARI_MS) : null,
        disembunyikan_admin_pada: null,
        alasan_disembunyikan: null,
        diedit_setelah_disembunyikan_pada: null,
        aspek,
        membantu: new Set(),
      });
      idUlasan += 1;
    }
  });

  // Satu akun web hanya boleh satu ulasan per kantor pos: buang duplikat contoh
  const sudah = new Set();
  db.ulasan = db.ulasan.filter((u) => {
    if (u.sumber !== 'web') return true;
    const kunci = `${u.pengguna_id}:${u.kantor_id}`;
    if (sudah.has(kunci)) return false;
    sudah.add(kunci);
    return true;
  });

  // Tanda membantu acak dari pengguna contoh
  db.ulasan.forEach((u) => {
    [7, 8, 9, 10, 11, 12].forEach((pid) => {
      if (pid !== u.pengguna_id && acak() < 0.08) u.membantu.add(pid);
    });
  });

  // Ulasan milik Budi (7): empat ulasan di Tembalang dan sekitarnya
  const kantorTembalang = db.kantor.filter((k) => k.kecamatan_id === 15);
  const ulasanBudi = [
    { kantor: kantorTembalang[0], rating: 5, teks: KALIMAT.pelayanan_petugas_staf[0], umur: 3 },
    { kantor: kantorTembalang[1], rating: 2, teks: KALIMAT.waktu_tunggu_antrean[1], umur: 40 },
    { kantor: kantorTembalang[2], rating: 1, teks: 'Pelayanannya parah sekali.', umur: 60 },
    { kantor: tersembunyi, rating: 4, teks: KALIMAT.fasilitas_parkir[0], umur: 90 },
  ];
  ulasanBudi.forEach((b, i) => {
    db.ulasan = db.ulasan.filter((u) => !(u.pengguna_id === 7 && u.kantor_id === b.kantor.id));
    const fotoId = 800 + i;
    if (i === 0) db.foto.set(fotoId, { id: fotoId, ulasan_id: 4000 + i, warna: '#E7C65A' });
    db.ulasan.push({
      id: 4000 + i,
      kantor_id: b.kantor.id,
      pengguna_id: 7,
      sumber: 'web',
      rating: b.rating,
      teks: b.teks,
      tanggal_ulasan: iso(sekarang - b.umur * HARI_MS),
      nama_penulis: null,
      foto: i === 0 ? [fotoId] : [],
      hilang_pada: null,
      disembunyikan_admin_pada: i === 2 ? iso(sekarang - 30 * HARI_MS) : null,
      alasan_disembunyikan: i === 2 ? 'Mengandung kata kasar atau tidak pantas' : null,
      diedit_setelah_disembunyikan_pada: i === 2 ? iso(sekarang - 10 * HARI_MS) : null,
      aspek: i === 2 ? [{ aspek: 'pelayanan_petugas_staf', sentimen: 'negative' }] : [],
      membantu: new Set(i === 0 ? [9, 10] : []),
    });
  });

  // Favorit Budi, termasuk kantor pos yang disembunyikan
  db.favorit.push(
    { pengguna_id: 7, kantor_id: kantorTembalang[0].id, dibuat_pada: iso(sekarang - 5 * HARI_MS) },
    { pengguna_id: 7, kantor_id: db.kantor[0].id, dibuat_pada: iso(sekarang - 15 * HARI_MS) },
    { pengguna_id: 7, kantor_id: tersembunyi.id, dibuat_pada: iso(sekarang - 80 * HARI_MS) },
  );

  // Laporan & Saran Budi + balasan + notifikasi
  db.laporanSaran.push(
    {
      id: 42,
      pengguna_id: 7,
      topik: 'data_kantor_pos',
      pesan: 'Jam buka hari Sabtu di web berbeda dengan papan di kantor.',
      dibuat_pada: iso(sekarang - 6 * HARI_MS),
    },
    {
      id: 37,
      pengguna_id: 7,
      topik: 'saran_fitur',
      pesan: 'Mohon tambahkan pilihan urutan menurut jarak dari rumah.',
      dibuat_pada: iso(sekarang - 25 * HARI_MS),
    },
    {
      id: 30,
      pengguna_id: 7,
      topik: 'tampilan_error',
      pesan: 'Peta tidak muncul saat dibuka dari ponsel lama saya.',
      dibuat_pada: iso(sekarang - 40 * HARI_MS),
    },
  );
  db.balasan.push(
    {
      id: 31,
      laporan_saran_id: 42,
      judul: 'Data jam buka sudah kami perbaiki',
      isi: 'Halo Budi Santoso,\nTerima kasih atas laporannya. Jam buka hari Sabtu sudah kami perbarui.\nSalam, Tim PosSemar',
      dibuat_pada: iso(sekarang - 2 * HARI_MS),
    },
    {
      id: 27,
      laporan_saran_id: 37,
      judul: 'Terima kasih atas saran Anda',
      isi: 'Halo Budi Santoso,\nSaran Anda kami catat sebagai bahan pertimbangan pengembangan PosSemar berikutnya.\nSalam, Tim PosSemar',
      dibuat_pada: iso(sekarang - 20 * HARI_MS),
    },
  );
  const notif = (id, jenis, isi, tautan, sasaran, umurJam, dibaca) => ({
    id,
    pengguna_id: 7,
    jenis,
    isi,
    tautan,
    sasaran_jenis: sasaran[0],
    sasaran_id: sasaran[1],
    dibaca_pada: dibaca ? iso(sekarang - (umurJam - 1) * 3600000) : null,
    dibuat_pada: iso(sekarang - umurJam * 3600000),
  });
  db.notifikasi.push(
    notif(
      105,
      'balasan_laporan',
      'Tim PosSemar membalas laporan Anda tentang Data kantor pos salah.',
      '/profil/pesan/31',
      ['balasan_laporan', 31],
      48,
      false,
    ),
    notif(
      104,
      'ulasan_disembunyikan',
      `Ulasan Anda untuk ${kantorTembalang[2].nama} disembunyikan oleh admin. Alasan: Mengandung kata kasar atau tidak pantas.`,
      '/profil/ulasan?ulasan=4002',
      ['review', 4002],
      720,
      false,
    ),
    notif(
      103,
      'balasan_laporan',
      'Tim PosSemar membalas laporan Anda tentang Saran fitur.',
      '/profil/pesan/27',
      ['balasan_laporan', 27],
      480,
      true,
    ),
  );

  isiAdmin(db);
  return db;
};

// ---------- Statistik  ----------

export const BATAS_MINIMAL = 5;
const BOBOT_M = 5;

export const ulasanTampil = (db) => {
  const tersembunyi = new Set(db.kantor.filter((k) => k.disembunyikan_pada).map((k) => k.id));
  return db.ulasan.filter(
    (u) => !u.hilang_pada && !u.disembunyikan_admin_pada && !tersembunyi.has(u.kantor_id),
  );
};

const skorMentah = ({ positif, negatif, netral }) => {
  const total = positif + negatif + netral;
  return total === 0 ? null : (((positif - negatif) / total + 1) / 2) * 100;
};

const hitungSebutan = (daftarUlasan) => {
  const hasil = new Map(ASPEK.map((a) => [a.kode, { positif: 0, negatif: 0, netral: 0 }]));
  daftarUlasan.forEach((u) =>
    u.aspek.forEach(({ aspek, sentimen }) => {
      const h = hasil.get(aspek);
      if (!h) return; // `lainnya` tidak tampil di sisi user
      if (sentimen === 'positive') h.positif += 1;
      else if (sentimen === 'negative') h.negatif += 1;
      else h.netral += 1;
    }),
  );
  return hasil;
};

const dua = (x) => Math.round(x * 100) / 100;

// 10 item {aspek, skor, jumlah, skor_urut} untuk sekumpulan ulasan tampil
export const skorAspek = (db, daftarUlasan) => {
  const kota = hitungSebutan(ulasanTampil(db));
  const sebutan = hitungSebutan(daftarUlasan);
  return ASPEK.map(({ kode }) => {
    const h = sebutan.get(kode);
    const n = h.positif + h.negatif + h.netral;
    const mentah = skorMentah(h);
    const skorKota = skorMentah(kota.get(kode)) ?? 50;
    return {
      aspek: kode,
      skor: n >= BATAS_MINIMAL ? Math.round(mentah) : null,
      jumlah: n,
      skor_urut: dua(((mentah ?? 0) * n + BOBOT_M * skorKota) / (n + BOBOT_M)),
    };
  });
};

export const ringkasRating = (daftarUlasan) => {
  const berbintang = daftarUlasan.filter((u) => u.rating);
  const sebaran = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  berbintang.forEach((u) => {
    sebaran[u.rating] += 1;
  });
  const total = berbintang.reduce((s, u) => s + u.rating, 0);
  return {
    rating_rata: berbintang.length ? Math.round((total / berbintang.length) * 10) / 10 : null,
    jumlah_ulasan: daftarUlasan.length,
    sebaran_bintang: {
      1: sebaran[1],
      2: sebaran[2],
      3: sebaran[3],
      4: sebaran[4],
      5: sebaran[5],
    },
  };
};

export const ulasanKantor = (db, kantorId) =>
  ulasanTampil(db).filter((u) => u.kantor_id === Number(kantorId));

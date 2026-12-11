import { cariAspek } from '@data/aspek';
import { KECAMATAN, cariKecamatan } from '@data/kecamatan';
import { labelTopik } from '@data/laporan';
import { G, POLA_EMAIL, galat, halaman, nomorTiket, potong, turunMenurut } from './bantu';
import { bentukFotoPengguna } from './bentuk';
import { ulasanTampil } from './db';
import { VERSI_ANALISIS, VERSI_LAMA } from './dbAdmin';
import {
  BATAS,
  KODE_10,
  KODE_11,
  angka,
  angkaNegatif,
  angkaRating,
  bentukFilter,
  dalamRentang,
  hitungSebutan,
  perluPerhatian,
  persenNegatif,
  rentangPeriode,
  sebutanAspek,
  skorDari,
  titikTren,
  trenBulanan,
} from './statistikAdmin';
import {
  BATCH_DIULANG,
  DETIK_PER_BATCH,
  UKURAN_BATCH_CONTOH,
  batalkan,
  buatPekerjaan,
  kemajuan,
  pekerjaanBerjalan,
  perluDianalisis,
  sinkron,
  tahapMulai,
} from './pekerjaan';

const HARI_MS = 24 * 60 * 60 * 1000;
const iso = (ms) => new Date(ms).toISOString();
const sekarangIso = (db) => iso(db.jam());

export const tokenAdmin = (a) => `contoh-admin-${a.id}-v${a.versi_token}`;

const ALASAN_ULASAN = {
  kata_kasar: 'Mengandung kata kasar atau tidak pantas',
  spam_promosi: 'Spam atau promosi',
  salah_tempat: 'Ulasan salah tempat',
  foto_tidak_pantas: 'Foto tidak pantas',
  data_pribadi: 'Mengandung data pribadi',
  lainnya: 'Lainnya',
};
const ALASAN_KANTOR = {
  tutup_permanen: 'Sudah tutup permanen',
  pindah_digabung: 'Pindah lokasi / digabung',
  bukan_kantor_pos: 'Bukan kantor pos',
  lainnya: 'Lainnya',
};
const KUNCI_PEKERJAAN = ['perbarui_data', 'persetujuan_tempat', 'tambah_kantor'];

// ---------- alat bantu ----------

const catatLog = (db, adminId, aksi, sasaranJenis, sasaranId, rincian = null) => {
  db.idBerikut.log += 1;
  db.log.unshift({
    id: db.idBerikut.log,
    admin_id: adminId,
    aksi,
    sasaran_jenis: sasaranJenis,
    sasaran_id: sasaranId,
    rincian,
    dibuat_pada: sekarangIso(db),
  });
};

const refAdmin = (db, id) => {
  const a = db.admin.find((x) => x.id === id);
  return a ? { id: a.id, nama: a.nama } : null;
};

const refPengguna = (db, id) => {
  const p = db.pengguna.find((x) => x.id === id);
  return p ? { id: p.id, nama_tampilan: p.nama_tampilan } : { id, nama_tampilan: 'Akun dihapus' };
};

const pilihan = (query, nama, boleh, bawaan) => {
  const nilai = query.get(nama);
  if (nilai === null || nilai === '') return bawaan;
  if (!boleh.includes(nilai)) throw G.tidakValid(`Nilai ${nama} tidak dikenal.`);
  return nilai;
};

const filterAnalisis = (db, query) => {
  const periode = pilihan(query, 'periode', ['30h', '90h', '12b', 'semua'], '12b');
  const sumber = pilihan(query, 'sumber', ['semua', 'google', 'web'], 'semua');
  const r = rentangPeriode(periode, db.jam());
  return {
    periode,
    sumber,
    r,
    filter: bentukFilter(periode, sumber, r),
    ini: dalamRentang(db, sumber, r.dari, r.sampai),
    lalu: r.lalu ? dalamRentang(db, sumber, r.lalu.dari, r.lalu.sampai) : null,
  };
};

const kantorTampil = (db) => db.kantor.filter((k) => !k.disembunyikan_pada);
const dariKantor = (daftar, kantorId) => daftar.filter((u) => u.kantor_id === kantorId);
const dariKecamatan = (db, daftar, kecId) => {
  const id = new Set(db.kantor.filter((k) => k.kecamatan_id === kecId).map((k) => k.id));
  return daftar.filter((u) => id.has(u.kantor_id));
};

const statusTampil = (u) =>
  u.hilang_pada ? 'hilang' : u.disembunyikan_admin_pada ? 'disembunyikan' : 'tampil';

const statusAnalisis = (u) => {
  if (!u.analisis) return 'belum';
  if (u.analisis.status === 'gagal') return 'gagal';
  return u.aspek.length ? 'selesai' : 'tanpa_aspek';
};

const daftarAspek = (u) => u.aspek.map(({ aspek, sentimen }) => ({ aspek, sentimen }));

const bentukUlasanAdmin = (db, u) => {
  const k = db.kantor.find((x) => x.id === u.kantor_id);
  return {
    id: u.id,
    sumber: u.sumber,
    kantor: { id: k.id, nama: k.nama, kecamatan_id: k.kecamatan_id },
    rating: u.rating ?? null,
    cuplikan: u.teks ? potong(u.teks, 160) : null,
    tanggal_ulasan: u.tanggal_ulasan,
    aspek: daftarAspek(u),
    status_analisis: statusAnalisis(u),
    status_tampil: statusTampil(u),
    perlu_tinjau: Boolean(u.diedit_setelah_disembunyikan_pada),
  };
};

const bentukUlasanContoh = (db, u) => {
  const k = db.kantor.find((x) => x.id === u.kantor_id);
  return {
    id: u.id,
    sumber: u.sumber,
    kantor: { id: k.id, nama: k.nama },
    rating: u.rating ?? null,
    teks: u.teks,
    tanggal_ulasan: u.tanggal_ulasan,
    aspek: daftarAspek(u),
  };
};

const infoDisembunyikan = (db, u) =>
  u.disembunyikan_admin_pada
    ? {
        pada: u.disembunyikan_admin_pada,
        oleh: refAdmin(db, u.disembunyikan_oleh),
        alasan: u.alasan_disembunyikan,
      }
    : null;

const laporanDari = (db, reviewId) => db.laporanUlasan.filter((l) => l.review_id === reviewId);

const perAlasan = (laporan) =>
  laporan.reduce((h, l) => ({ ...h, [l.alasan]: (h[l.alasan] ?? 0) + 1 }), {});

const bentukUlasanDetail = (db, u, admin) => {
  const penulisWeb = u.pengguna_id ? db.pengguna.find((p) => p.id === u.pengguna_id) : null;
  const laporan = laporanDari(db, u.id);
  return {
    ...bentukUlasanAdmin(db, u),
    teks: u.teks ?? null,
    foto: u.foto.map((id) => ({
      url: `/api/v1/foto/${id}`,
      url_kecil: `/api/v1/foto/${id}?ukuran=kecil`,
    })),
    penulis: penulisWeb
      ? { nama: penulisWeb.nama_tampilan, foto: bentukFotoPengguna(penulisWeb) }
      : {
          nama: u.nama_penulis ?? 'Pengguna Google',
          foto: {
            jenis: 'inisial',
            url: null,
            url_kecil: null,
            inisial: (u.nama_penulis ?? 'PG').slice(0, 1).toUpperCase(),
            indeks_warna: u.id % 6,
          },
        },
    analisis: u.analisis
      ? {
          label_source: u.analisis.label_source,
          versi_analisis: u.analisis.versi,
          dianalisis_pada: u.analisis.dianalisis_pada,
          status: u.analisis.status,
        }
      : null,
    jumlah_membantu: u.membantu.size,
    disembunyikan: infoDisembunyikan(db, u),
    laporan:
      admin.peran === 'pemantau'
        ? null
        : { jumlah: laporan.length, per_alasan: perAlasan(laporan) },
    riwayat_moderasi: db.log
      .filter((l) => l.sasaran_jenis === 'review' && l.sasaran_id === u.id)
      .map((l) => ({
        aksi: l.aksi,
        admin: refAdmin(db, l.admin_id),
        dibuat_pada: l.dibuat_pada,
        alasan: l.rincian?.alasan ?? null,
      })),
  };
};

const bentukAdmin = (a) => ({
  id: a.id,
  nama: a.nama,
  email: a.email,
  peran: a.peran,
  wajib_ganti_sandi: a.wajib_ganti_sandi,
  terakhir_masuk_pada: a.terakhir_masuk_pada,
});

const bentukAkunAdmin = (db, a) => ({
  ...bentukAdmin(a),
  aktif: a.aktif,
  terkunci_sampai:
    a.dikunci_sampai && Date.parse(a.dikunci_sampai) > db.jam() ? a.dikunci_sampai : null,
  dibuat_oleh: a.dibuat_oleh ? refAdmin(db, a.dibuat_oleh) : null,
  dibuat_pada: a.dibuat_pada,
});

// Mode ?msw=macet: pekerjaan seolah macet (uji peringatan macet dan tombol Hentikan paksa):
// Perbarui Data pada detik 20–65, Update Analisis pada detik 10–22. Waktu sungguhan: 5/10 menit.
const macetTiruan = (db, job) => {
  if (!db.macet || job.status !== 'berjalan') return false;
  const t = (db.jam() - Date.parse(job.mulai)) / 1000;
  if (job.jenis === 'perbarui_data') return t >= 20 && t < 65;
  if (job.jenis === 'analisis') return t >= 10 && t < 22;
  return false;
};

const namaWilayah = (db, jenis, id) =>
  jenis === 'kantor'
    ? (db.kantor.find((k) => k.id === id)?.nama ?? '')
    : (KECAMATAN.find((k) => k.id === id)?.nama ?? '');

// Run Update Analisis lama (data contoh tanpa simulasi): rincian dari `arsip`
const rincianAnalisisArsip = (db, job) => {
  const a = job.arsip.analisis;
  const r = job.ringkasan;
  const total = job.jumlah_target ?? 0;
  const ulasanRun = db.ulasan.filter(
    (u) => u.analisis?.pekerjaan_id === job.id && u.analisis.status === 'selesai',
  );
  return {
    mode: r.mode,
    batch_selesai: job.arsip.batch.length,
    batch_total: job.arsip.batch.length,
    review_selesai: total,
    review_total: total,
    gagal: r.gagal,
    jalur_aturan: r.jalur_aturan,
    versi_model: a.versi_model,
    rata_detik_per_batch: a.rata_detik_per_batch,
    perkiraan_sisa_detik: null,
    distribusi: KODE_11.map((kode) => sebutanAspek(kode, ulasanRun, null)),
    dampak_kantor: a.dampak_kantor,
    perubahan_skor: a.perubahan_skor.map((x) => ({ ...x, nama: namaWilayah(db, x.jenis, x.id) })),
  };
};

// Isi PekerjaanDetail.analisis (bentuk_respons_admin.md 7)
const rincianAnalisis = (db, job, t) => {
  const { sim } = job;
  const selesaiBatch = Math.floor(sim.diproses / UKURAN_BATCH_CONTOH);
  const dampak = [...sim.dampak.entries()]
    .map(([kantorId, d]) => {
      const k = db.kantor.find((x) => x.id === kantorId);
      return { kantor: { id: k.id, nama: k.nama }, ...d };
    })
    .sort((a, b) => b.dianalisis - a.dianalisis || b.negatif_bertambah - a.negatif_bertambah)
    .slice(0, 10);
  const akhirAnalisis = 10 + DETIK_PER_BATCH * sim.batchTotal;
  const berhasil = sim.perlu.slice(0, sim.diproses).filter(({ u }) => !sim.gagalId.has(u.id));
  return {
    mode: job.ringkasan.mode,
    batch_selesai:
      sim.diproses >= sim.perlu.length ? sim.batchTotal : Math.min(sim.batchTotal, selesaiBatch),
    batch_total: sim.batchTotal,
    review_selesai: sim.diproses,
    review_total: sim.perlu.length,
    gagal: job.ringkasan.gagal,
    jalur_aturan: job.ringkasan.jalur_aturan,
    versi_model: t >= 8 || job.status !== 'berjalan' ? VERSI_ANALISIS : null,
    rata_detik_per_batch: selesaiBatch > 0 || job.status !== 'berjalan' ? DETIK_PER_BATCH : null,
    perkiraan_sisa_detik:
      job.status === 'berjalan' ? Math.max(0, Math.round(akhirAnalisis + 3 - t)) : null,
    distribusi: KODE_11.map((kode) =>
      sebutanAspek(
        kode,
        berhasil.map((p) => p.u),
        null,
      ),
    ),
    dampak_kantor: dampak,
    perubahan_skor: job.status === 'selesai' ? (sim.perubahanSkor ?? []) : [],
  };
};

const bentukPekerjaan = (db, job) => {
  sinkron(db, job);
  return {
    id: job.id,
    jenis: job.jenis,
    pemicu: job.pemicu,
    dimulai_oleh: job.dimulai_oleh ? refAdmin(db, job.dimulai_oleh) : null,
    status: job.status,
    tahap: job.tahap,
    mulai: job.mulai,
    selesai: job.selesai,
    denyut_terakhir: job.denyut_terakhir,
    macet:
      (job.status === 'berjalan' && db.jam() - Date.parse(job.denyut_terakhir) > 10 * 60 * 1000) ||
      macetTiruan(db, job),
    kemajuan: kemajuan(db, job),
    jumlah_target: job.jumlah_target,
    jumlah_berhasil: job.jumlah_berhasil,
    jumlah_gagal: job.jumlah_gagal,
    batas_biaya_usd: job.batas_biaya_usd,
    biaya_usd: job.biaya_usd,
    pesan_error: job.pesan_error,
    ringkasan: ringkasanPekerjaan(db, job),
  };
};

const ringkasanPekerjaan = (db, job) => {
  if (!job.ringkasan) return null;
  if (job.jenis === 'analisis') {
    const { dianalisis, gagal, jalur_aturan: jalur, mode } = job.ringkasan;
    return { dianalisis, gagal, jalur_aturan: jalur, mode };
  }
  if (job.jenis === 'tambah_kantor') {
    const r = job.ringkasan;
    return {
      nama: r.nama ?? null,
      disimpan: Boolean(r.disimpan),
      kantor_id: r.kantor_id ?? null,
      place_id: r.place_id ?? job.sim?.placeId ?? null,
      kategori: r.kategori ?? null,
      jumlah_ulasan_google: r.jumlah_ulasan_google ?? null,
    };
  }
  if (job.jenis === 'persetujuan_tempat') {
    const k = db.kantor.find((x) => x.id === job.ringkasan.kantor_id);
    return { kantor: { id: k.id, nama: k.nama } };
  }
  const { review_baru: b, review_berubah: u, review_hilang: h, ditahan } = job.ringkasan;
  return { review_baru: b, review_berubah: u, review_hilang: h, ditahan };
};

const tanpaKunciRun = ({ pekerjaan_id: _p, kantor_id: _k, ...isi }) => isi;

const bentukTempatRun = (db, r) => {
  const k = db.kantor.find((x) => x.id === r.kantor_id);
  const t = db.target.find((x) => x.kantor_id === r.kantor_id);
  return { kantor: { id: k.id, nama: k.nama }, place_id: t.place_id, ...tanpaKunciRun(r) };
};

const bentukKantorData = (db, k) => {
  const t = db.target.find((x) => x.kantor_id === k.id);
  const runTerakhir = db.pekerjaan.find(
    (p) => p.jenis === 'perbarui_data' && p.status === 'selesai',
  );
  const baris = runTerakhir
    ? db.pekerjaanTempat.find((r) => r.pekerjaan_id === runTerakhir.id && r.kantor_id === k.id)
    : null;
  return {
    id: k.id,
    nama: k.nama,
    alamat: k.alamat,
    telepon: k.telepon,
    kecamatan_id: k.kecamatan_id,
    lat: k.lat,
    lng: k.lng,
    jam_operasional: k.jam_operasional,
    jam_operasional_teks: k.jam_operasional_teks,
    jam_terbaca: k.jam_operasional !== null,
    disembunyikan: k.disembunyikan_pada
      ? {
          pada: k.disembunyikan_pada,
          oleh: refAdmin(db, k.disembunyikan_oleh),
          alasan: k.alasan_disembunyikan,
        }
      : null,
    target: t ? { place_id: t.place_id, aktif: t.aktif, catatan: t.catatan } : null,
    laporan_30_hari: db.laporanTempat.filter(
      (l) => l.kantor_id === k.id && db.jam() - Date.parse(l.dibuat_pada) < 30 * HARI_MS,
    ).length,
    terakhir_discrape_pada: k.terakhir_discrape_pada,
    hasil_scrape_terakhir: baris?.status ?? null,
    // D-306: angka untuk dialog Sembunyikan kantor pos (ulasan yang ikut tidak dihitung, favorit)
    jumlah_ulasan: db.ulasan.filter(
      (u) => u.kantor_id === k.id && !u.hilang_pada && !u.disembunyikan_admin_pada,
    ).length,
    jumlah_favorit: db.favorit.filter((f) => f.kantor_id === k.id).length,
  };
};

const bentukLaporanTempat = (db, l) => {
  const k = db.kantor.find((x) => x.id === l.kantor_id);
  return {
    id: l.id,
    kantor: { id: k.id, nama: k.nama },
    jenis: l.jenis,
    isi: l.isi,
    pelapor: refPengguna(db, l.pengguna_id),
    dibuat_pada: l.dibuat_pada,
    ditinjau_pada: l.ditinjau_pada ?? null,
    ditinjau_oleh: l.ditinjau_oleh ? refAdmin(db, l.ditinjau_oleh) : null,
  };
};

const bentukLaporanUlasan = (db, l) => ({
  id: l.id,
  alasan: l.alasan,
  pelapor: refPengguna(db, l.pengguna_id),
  dibuat_pada: l.dibuat_pada,
  ditinjau_pada: l.ditinjau_pada ?? null,
  ditinjau_oleh: l.ditinjau_oleh ? refAdmin(db, l.ditinjau_oleh) : null,
});

const dibacaPada = (db, balasanId) =>
  db.notifikasi.find((n) => n.sasaran_jenis === 'balasan_laporan' && n.sasaran_id === balasanId)
    ?.dibaca_pada ?? null;

const bentukBalasan = (db, b) => ({
  id: b.id,
  judul: b.judul,
  isi: b.isi,
  dibuat_pada: b.dibuat_pada,
  admin: refAdmin(db, b.admin_id),
  dibaca_pada: dibacaPada(db, b.id),
});

const cariUlasan = (db, id) => {
  const u = db.ulasan.find((x) => x.id === Number(id));
  if (!u) throw G.tidakDitemukan('Ulasan tidak ditemukan.');
  return u;
};

const cariKantor = (db, id) => {
  const k = db.kantor.find((x) => x.id === Number(id));
  if (!k) throw G.tidakDitemukan('Kantor pos tidak ditemukan.');
  return k;
};

const cariPekerjaan = (db, id) => {
  const job = db.pekerjaan.find((x) => x.id === Number(id));
  if (!job) throw G.tidakDitemukan('Pekerjaan tidak ditemukan.');
  pekerjaanBerjalan(db); // pekerjaan lain (mis. persetujuan tempat) ikut disinkronkan
  return sinkron(db, job);
};

const galatBerjalan = (db, job) =>
  galat(409, 'PEKERJAAN_BERJALAN', 'Pekerjaan lain sedang berjalan. Tunggu sampai selesai.', {
    pekerjaan: { id: job.id, jenis: job.jenis, tahap: job.tahap, mulai: job.mulai },
  });

const periksaKunciData = (db) => {
  const job = pekerjaanBerjalan(db);
  if (job && KUNCI_PEKERJAAN.includes(job.jenis)) throw galatBerjalan(db, job);
};

const periksaAlasan = (body, daftar) => {
  const salah = [];
  if (!(body?.alasan in daftar)) salah.push(['alasan', 'Pilih alasan.']);
  const ket = typeof body?.keterangan === 'string' ? body.keterangan.trim() : '';
  if (ket.length > 300) salah.push(['keterangan', 'Keterangan maksimal 300 karakter.']);
  if (body?.alasan === 'lainnya' && !ket)
    salah.push(['keterangan', 'Isi keterangan untuk "Lainnya".']);
  if (salah.length) throw G.validasi(salah);
  const label = daftar[body.alasan];
  return { kode: body.alasan, keterangan: ket || null, teks: ket ? `${label}: ${ket}` : label };
};

const kirimNotifUlasan = (db, u, jenis, alasan) => {
  if (u.sumber !== 'web' || !u.pengguna_id) return;
  const k = db.kantor.find((x) => x.id === u.kantor_id);
  db.idBerikut.notifikasi += 1;
  db.notifikasi.push({
    id: db.idBerikut.notifikasi,
    pengguna_id: u.pengguna_id,
    jenis,
    isi:
      jenis === 'ulasan_disembunyikan'
        ? `Ulasan Anda untuk ${k.nama} disembunyikan oleh admin. Alasan: ${alasan}.`
        : `Ulasan Anda untuk ${k.nama} tampil kembali.`,
    tautan: `/profil/ulasan?ulasan=${u.id}`,
    sasaran_jenis: 'review',
    sasaran_id: u.id,
    dibaca_pada: null,
    dibuat_pada: sekarangIso(db),
  });
};

const tandaiLaporanDitinjau = (db, reviewId, adminId) => {
  laporanDari(db, reviewId).forEach((l) => {
    if (!l.ditinjau_pada) {
      l.ditinjau_pada = sekarangIso(db);
      l.ditinjau_oleh = adminId;
    }
  });
};

const perluTinjau = (db) => db.ulasan.filter((u) => u.diedit_setelah_disembunyikan_pada);

const antrean = (db) => {
  const a = {
    laporan_ulasan: db.laporanUlasan.filter((l) => !l.ditinjau_pada).length,
    laporan_tempat: db.laporanTempat.filter((l) => !l.ditinjau_pada).length,
    laporan_saran: db.laporanSaran.filter(
      (l) => !db.balasan.some((b) => b.laporan_saran_id === l.id),
    ).length,
    ulasan_diedit: perluTinjau(db).length,
  };
  return { ...a, total: a.laporan_ulasan + a.laporan_tempat + a.laporan_saran + a.ulasan_diedit };
};

// Kelompok kecamatan dan kantor pos untuk "perlu perhatian"
const kelompokPerhatian = (db, ini, lalu) => [
  ...KECAMATAN.map((kec) => ({
    jenis: 'kecamatan',
    id: kec.id,
    nama: kec.nama,
    daftar: dariKecamatan(db, ini, kec.id),
    daftarLalu: lalu ? dariKecamatan(db, lalu, kec.id) : [],
  })),
  ...kantorTampil(db).map((k) => ({
    jenis: 'kantor_pos',
    id: k.id,
    nama: k.nama,
    daftar: dariKantor(ini, k.id),
    daftarLalu: lalu ? dariKantor(lalu, k.id) : [],
  })),
];

const heatmap = (db, ini) =>
  KECAMATAN.map((kec) => {
    const daftar = dariKecamatan(db, ini, kec.id);
    return {
      kecamatan_id: kec.id,
      kode: kec.kode,
      nama: kec.nama,
      aspek: KODE_10.map((kode) => {
        const h = hitungSebutan(daftar, kode);
        return { aspek: kode, skor: skorDari(h), n: h.positif + h.netral + h.negatif };
      }),
    };
  });

const kpiKota = (db, ini, lalu, daftarKantor) => {
  const t30 = db.jam() - 30 * HARI_MS;
  const baru = dalamRentang(db, 'semua', t30, db.jam()).length;
  const baruLalu = dalamRentang(db, 'semua', t30 - 30 * HARI_MS, t30).length;
  const cukup = daftarKantor.filter((k) => dariKantor(ini, k.id).length >= BATAS).length;
  return {
    rating_rata: angkaRating(ini, lalu),
    ulasan_periode: angka(ini.length, ini.length, lalu ? lalu.length : undefined),
    ulasan_baru_30_hari: angka(baru, baru, baruLalu),
    persen_negatif: angkaNegatif(ini, lalu),
    kantor_data_cukup: { nilai: cukup, dari_total: daftarKantor.length },
  };
};

const dataKecamatan = (db, kec, ini, lalu) => {
  const daftar = dariKecamatan(db, ini, kec.id);
  const daftarLalu = lalu ? dariKecamatan(db, lalu, kec.id) : null;
  return {
    kecamatan_id: kec.id,
    kode: kec.kode,
    nama: kec.nama,
    jumlah_kantor: kantorTampil(db).filter((k) => k.kecamatan_id === kec.id).length,
    jumlah_ulasan: daftar.length,
    rating_rata: angkaRating(daftar, daftarLalu),
    persen_negatif: angkaNegatif(daftar, daftarLalu),
    aspek: KODE_10.map((kode) => sebutanAspek(kode, daftar, daftarLalu)),
  };
};

const barisKantor = (db, ini, lalu, aspek, admin) => {
  const perhatian = new Set(
    perluPerhatian(kelompokPerhatian(db, ini, lalu), lalu)
      .filter((p) => p.jenis === 'kantor_pos')
      .map((p) => p.id),
  );
  const baris = kantorTampil(db).map((k) => {
    const daftar = dariKantor(ini, k.id);
    const daftarLalu = lalu ? dariKantor(lalu, k.id) : null;
    const neg = angkaNegatif(daftar, daftarLalu);
    const t = db.target.find((x) => x.kantor_id === k.id);
    return {
      id: k.id,
      nama: k.nama,
      kecamatan_id: k.kecamatan_id,
      lat: k.lat,
      lng: k.lng,
      rating_rata: angkaRating(daftar, daftarLalu),
      jumlah_ulasan: daftar.length,
      persen_negatif: neg,
      skor_aspek: aspek
        ? (({ aspek: a, skor, n, perubahan }) => ({ aspek: a, skor, n, perubahan }))(
            sebutanAspek(aspek, daftar, daftarLalu),
          )
        : null,
      data_cukup: neg.n >= BATAS,
      peringkat_kecamatan: null,
      peringkat_kota: null,
      terakhir_discrape_pada: k.terakhir_discrape_pada,
      penanda: {
        perlu_perhatian: perhatian.has(k.id),
        ada_laporan:
          admin.peran === 'pemantau'
            ? null
            : db.laporanTempat.some(
                (l) => l.kantor_id === k.id && db.jam() - Date.parse(l.dibuat_pada) < 30 * HARI_MS,
              ),
        target_nonaktif: !t?.aktif,
      },
    };
  });
  const cukup = baris.filter((b) => b.data_cukup);
  const urutNeg = (a, b) => a.persen_negatif.nilai - b.persen_negatif.nilai || a.id - b.id;
  [...cukup].sort(urutNeg).forEach((b, i) => {
    b.peringkat_kota = i + 1;
  });
  KECAMATAN.forEach((kec) => {
    cukup
      .filter((b) => b.kecamatan_id === kec.id)
      .sort(urutNeg)
      .forEach((b, i) => {
        b.peringkat_kecamatan = i + 1;
      });
  });
  return baris;
};

// Arah urut A-25 tetap per nilai: yang terburuk dulu (D-277); nilai null selalu di bawah
const naikNull = (x, y) => (x === null ? (y === null ? 0 : 1) : y === null ? -1 : x - y);
const URUT_KANTOR = {
  negatif: (a, b) => (b.persen_negatif.nilai ?? -1) - (a.persen_negatif.nilai ?? -1),
  rating: (a, b) => naikNull(a.rating_rata.nilai ?? null, b.rating_rata.nilai ?? null),
  ulasan: (a, b) => b.jumlah_ulasan - a.jumlah_ulasan,
  skor: (a, b) => naikNull(a.skor_aspek?.skor ?? null, b.skor_aspek?.skor ?? null),
  nama: (a, b) => a.nama.localeCompare(b.nama, 'id'),
};

const ekspor = (db, query, admin) => {
  const f = filterAnalisis(db, query);
  const cakupan = pilihan(
    query,
    'cakupan',
    ['kota', 'kecamatan', 'kantor_pos', 'aspek', 'ulasan'],
    'kota',
  );
  const id = query.get('id') ?? '';
  let ini = f.ini;
  let lalu = f.lalu;
  let label = 'Kota Semarang';
  let bagianBerkas = 'Kota-Semarang';
  let wilayah = { heatmap: heatmap(db, f.ini) };
  if (cakupan === 'kecamatan') {
    const kec = id.split(',').map((x) => cariKecamatan(x));
    if (!id || kec.some((k) => !k) || kec.length > 16)
      throw G.tidakValid('id kecamatan tidak valid.');
    const idSet = new Set(kec.map((k) => k.id));
    const pilih = (daftar) =>
      daftar.filter((u) => idSet.has(db.kantor.find((k) => k.id === u.kantor_id).kecamatan_id));
    ini = pilih(f.ini);
    lalu = f.lalu ? pilih(f.lalu) : null;
    label = kec.length === 1 ? `Kecamatan ${kec[0].nama}` : `${kec.length} kecamatan`;
    bagianBerkas = kec.length === 1 ? kec[0].nama.replace(/\s+/g, '-') : `${kec.length}-kecamatan`;
    const kota = KODE_10.map((kode) => skorDari(hitungSebutan(f.ini, kode)));
    wilayah = {
      banding_kota: KODE_10.map((kode, i) => {
        const skor = skorDari(hitungSebutan(ini, kode));
        return {
          aspek: kode,
          skor,
          skor_kota: kota[i],
          di_atas_kota: skor === null || kota[i] === null ? null : skor >= kota[i],
        };
      }),
    };
  }
  if (cakupan === 'kantor_pos') {
    const k = cariKantor(db, id);
    ini = dariKantor(f.ini, k.id);
    lalu = f.lalu ? dariKantor(f.lalu, k.id) : null;
    label = k.nama;
    bagianBerkas = k.nama.replace(/\s+/g, '-');
    wilayah = { aspek: KODE_10.map((kode) => sebutanAspek(kode, ini, lalu)) };
  }
  if (cakupan === 'aspek') {
    if (!KODE_11.includes(id)) throw G.tidakValid('Kode aspek tidak dikenal.');
    label = cariAspek(id)?.label ?? 'Lainnya';
    bagianBerkas = `aspek-${id}`;
    wilayah = {
      per_kecamatan: KECAMATAN.map((kec) => {
        const h = hitungSebutan(dariKecamatan(db, f.ini, kec.id), id);
        return {
          kecamatan_id: kec.id,
          nama: kec.nama,
          skor: skorDari(h),
          n: h.positif + h.netral + h.negatif,
        };
      }),
    };
  }
  if (cakupan === 'ulasan') {
    // D-317: Excel hasil filter Jelajah Ulasan
    label = 'Ulasan hasil filter';
    bagianBerkas = 'Ulasan';
  }
  const PERIODE_BERKAS = { '30h': '30-hari', '90h': '90-hari', '12b': '12-bulan', semua: 'semua' };
  const tanggal = new Date(db.jam() + 7 * 3600000).toISOString().slice(0, 10);
  catatLog(db, admin.id, 'ekspor_laporan', null, null, {
    cakupan,
    id,
    periode: f.periode,
    sumber: f.sumber,
  });
  return {
    f,
    ini,
    lalu,
    cakupan,
    id,
    label,
    wilayah,
    namaBerkas: `PosSemar_${bagianBerkas}_${PERIODE_BERKAS[f.periode]}_${tanggal}`,
  };
};

export const RUTE_ADMIN = [
  // ---------- 3. Akun admin dan log ----------
  {
    kode: 'A-01',
    method: 'POST',
    path: '/admin/masuk',
    peran: null,
    jalankan: ({ db, body }) => {
      if (db.terlaluSering) throw G.terlaluSering(900);
      const email = String(body?.email ?? '').toLowerCase();
      const a = db.admin.find((x) => x.email.toLowerCase() === email);
      const terkunci = a?.dikunci_sampai && Date.parse(a.dikunci_sampai) > db.jam();
      if (!a || !a.aktif || terkunci || a.kata_sandi !== body?.kata_sandi) {
        if (a && a.aktif && !terkunci) {
          a.gagal_masuk += 1;
          if (a.gagal_masuk >= 5) {
            a.dikunci_sampai = iso(db.jam() + 15 * 60 * 1000);
            a.gagal_masuk = 0;
            catatLog(db, a.id, 'akun_dikunci', 'admin', a.id);
          }
        }
        catatLog(db, a?.id ?? null, 'masuk_gagal', null, null, { ip: '127.0.xxx.xxx' });
        throw G.kredensialSalah();
      }
      a.gagal_masuk = 0;
      a.terakhir_masuk_pada = sekarangIso(db);
      catatLog(db, a.id, 'masuk', null, null);
      return { data: { token: tokenAdmin(a), admin: bentukAdmin(a) } };
    },
  },
  {
    kode: 'A-02',
    method: 'POST',
    path: '/admin/keluar',
    peran: 'PAS',
    bolehWajibGanti: true,
    jalankan: () => ({ status: 204 }),
  },
  {
    kode: 'A-03',
    method: 'GET',
    path: '/admin/saya',
    peran: 'PAS',
    jalankan: ({ admin }) => ({ data: bentukAdmin(admin) }),
  },
  {
    kode: 'A-04',
    method: 'PATCH',
    path: '/admin/saya',
    peran: 'PAS',
    jalankan: ({ body, admin }) => {
      const nama = typeof body?.nama === 'string' ? body.nama.trim() : '';
      if (nama.length < 2 || nama.length > 50) throw G.validasi([['nama', 'Nama 2–50 karakter.']]);
      admin.nama = nama;
      return { data: bentukAdmin(admin) };
    },
  },
  {
    kode: 'A-05',
    method: 'POST',
    path: '/admin/saya/kata-sandi',
    peran: 'PAS',
    bolehWajibGanti: true,
    jalankan: ({ db, body, admin }) => {
      if (body?.kata_sandi_lama !== admin.kata_sandi) throw G.kredensialSalah();
      const baru = body?.kata_sandi_baru;
      if (typeof baru !== 'string' || baru.length < 10 || baru.length > 72) {
        throw G.validasi([['kata_sandi_baru', 'Kata sandi 10–72 karakter.']]);
      }
      admin.kata_sandi = baru;
      admin.wajib_ganti_sandi = false;
      admin.versi_token += 1;
      catatLog(db, admin.id, 'ganti_sandi', 'admin', admin.id);
      return { data: { token: tokenAdmin(admin) } };
    },
  },
  {
    kode: 'A-06',
    method: 'POST',
    path: '/admin/saya/keluar-semua',
    peran: 'PAS',
    jalankan: ({ db, admin }) => {
      admin.versi_token += 1;
      catatLog(db, admin.id, 'keluar_semua', 'admin', admin.id);
      return { status: 204 };
    },
  },
  {
    kode: 'A-07',
    method: 'GET',
    path: '/admin/akun',
    peran: 'S',
    jalankan: ({ db }) => ({
      data: [...db.admin]
        .sort((a, b) => (a.dibuat_pada < b.dibuat_pada ? -1 : 1))
        .map((a) => bentukAkunAdmin(db, a)),
      meta: { berikutnya: null, batas: 100 },
    }),
  },
  {
    kode: 'A-08',
    method: 'POST',
    path: '/admin/akun',
    peran: 'S',
    jalankan: ({ db, body, admin }) => {
      const nama = typeof body?.nama === 'string' ? body.nama.trim() : '';
      const email = typeof body?.email === 'string' ? body.email.trim() : '';
      const salah = [];
      if (nama.length < 2 || nama.length > 50) salah.push(['nama', 'Nama 2–50 karakter.']);
      if (!POLA_EMAIL.test(email) || email.length > 254)
        salah.push(['email', 'Email tidak valid.']);
      if (!['superuser', 'admin', 'pemantau'].includes(body?.peran))
        salah.push(['peran', 'Pilih peran.']);
      if (salah.length) throw G.validasi(salah);
      if (db.admin.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
        throw G.sudahAda('Email ini sudah dipakai akun admin lain.');
      }
      const id = Math.max(...db.admin.map((a) => a.id)) + 1;
      const sementara = 'Xy7k-Pq3m-Rt8w';
      const akun = {
        id,
        nama,
        email,
        kata_sandi: sementara,
        peran: body.peran,
        aktif: true,
        wajib_ganti_sandi: true,
        versi_token: 0,
        gagal_masuk: 0,
        dikunci_sampai: null,
        dibuat_oleh: admin.id,
        terakhir_masuk_pada: null,
        dibuat_pada: sekarangIso(db),
      };
      db.admin.push(akun);
      catatLog(db, admin.id, 'buat_admin', 'admin', id, { peran: body.peran });
      return {
        status: 201,
        data: { akun: bentukAkunAdmin(db, akun), kata_sandi_sementara: sementara },
      };
    },
  },
  {
    kode: 'A-09',
    method: 'PATCH',
    path: '/admin/akun/:id',
    peran: 'S',
    jalankan: ({ db, params, body, admin }) => {
      const akun = db.admin.find((a) => a.id === Number(params.id));
      if (!akun) throw G.tidakDitemukan('Akun admin tidak ditemukan.');
      if (akun.id === admin.id) throw G.aksesDitolak('Akun sendiri diubah dari Profil saya.');
      const peranBaru = body?.peran ?? akun.peran;
      const aktifBaru = body?.aktif ?? akun.aktif;
      if (!['superuser', 'admin', 'pemantau'].includes(peranBaru)) {
        throw G.validasi([['peran', 'Peran tidak dikenal.']]);
      }
      const sisaSuper = db.admin.filter(
        (a) => a.id !== akun.id && a.peran === 'superuser' && a.aktif,
      ).length;
      if (sisaSuper + (peranBaru === 'superuser' && aktifBaru ? 1 : 0) === 0) {
        throw galat(409, 'KEADAAN_BERUBAH', 'Harus tetap ada minimal satu superuser aktif.');
      }
      if (body?.email !== undefined) {
        const email = String(body.email).trim();
        if (!POLA_EMAIL.test(email)) throw G.validasi([['email', 'Email tidak valid.']]);
        if (
          db.admin.some((a) => a.id !== akun.id && a.email.toLowerCase() === email.toLowerCase())
        ) {
          throw G.sudahAda('Email ini sudah dipakai akun admin lain.');
        }
        akun.email = email;
      }
      if (peranBaru !== akun.peran) {
        catatLog(db, admin.id, 'ubah_peran', 'admin', akun.id, {
          lama: akun.peran,
          baru: peranBaru,
        });
        akun.peran = peranBaru;
        akun.versi_token += 1;
      }
      if (aktifBaru !== akun.aktif) {
        catatLog(
          db,
          admin.id,
          aktifBaru ? 'aktifkan_admin' : 'nonaktifkan_admin',
          'admin',
          akun.id,
        );
        akun.aktif = aktifBaru;
        akun.versi_token += 1;
      }
      return { data: bentukAkunAdmin(db, akun) };
    },
  },
  {
    kode: 'A-10',
    method: 'POST',
    path: '/admin/akun/:id/atur-ulang-sandi',
    peran: 'S',
    jalankan: ({ db, params, admin }) => {
      const akun = db.admin.find((a) => a.id === Number(params.id));
      if (!akun) throw G.tidakDitemukan('Akun admin tidak ditemukan.');
      const sementara = 'Mn4b-Vc6x-Zl2q';
      Object.assign(akun, { kata_sandi: sementara, wajib_ganti_sandi: true });
      akun.versi_token += 1;
      catatLog(db, admin.id, 'atur_ulang_sandi', 'admin', akun.id);
      return { data: { kata_sandi_sementara: sementara } };
    },
  },
  {
    kode: 'A-11',
    method: 'GET',
    path: '/admin/log',
    peran: 'S',
    jalankan: ({ db, query }) => {
      const adminId = query.get('admin');
      const aksi = query.get('aksi') ? query.get('aksi').split(',') : null;
      const dari = query.get('dari') ? Date.parse(`${query.get('dari')}T00:00:00+07:00`) : null;
      const sampai = query.get('sampai')
        ? Date.parse(`${query.get('sampai')}T23:59:59+07:00`)
        : null;
      const daftar = db.log
        .filter((l) => !adminId || l.admin_id === Number(adminId))
        .filter((l) => !aksi || aksi.includes(l.aksi))
        .filter((l) => dari === null || Date.parse(l.dibuat_pada) >= dari)
        .filter((l) => sampai === null || Date.parse(l.dibuat_pada) <= sampai)
        .sort(turunMenurut('dibuat_pada'));
      const { isi, meta } = halaman(daftar, query, 50);
      const namaSasaran = (l) => {
        if (l.sasaran_jenis === 'kantor_pos')
          return db.kantor.find((k) => k.id === l.sasaran_id)?.nama ?? null;
        if (l.sasaran_jenis === 'review') return `Ulasan #${l.sasaran_id}`;
        if (l.sasaran_jenis === 'admin') return refAdmin(db, l.sasaran_id)?.nama ?? null;
        if (l.sasaran_jenis === 'pekerjaan') return `Pekerjaan #${l.sasaran_id}`;
        if (l.sasaran_jenis === 'laporan_saran') return nomorTiket(l.sasaran_id);
        return null;
      };
      return {
        data: isi.map((l) => ({
          id: l.id,
          dibuat_pada: l.dibuat_pada,
          admin: refAdmin(db, l.admin_id),
          aksi: l.aksi,
          sasaran_jenis: l.sasaran_jenis,
          sasaran_id: l.sasaran_id,
          sasaran_nama: namaSasaran(l),
          rincian: l.rincian,
        })),
        meta,
      };
    },
  },

  // ---------- 4. Ringkasan dan analisis ----------
  {
    kode: 'A-20',
    method: 'GET',
    path: '/admin/ringkasan',
    peran: 'PAS',
    jalankan: ({ db, query }) => {
      const { filter, ini, lalu, r } = filterAnalisis(db, query);
      const perAspek = Object.fromEntries(
        KODE_11.map((kode) => [kode, trenBulanan(ini, r.dari, r.sampai, titikTren(kode))]),
      );
      return {
        data: {
          filter,
          kpi: kpiKota(db, ini, lalu, kantorTampil(db)),
          aspek: KODE_10.map((kode) => sebutanAspek(kode, ini, lalu)).sort(
            (a, b) => (b.persen_negatif ?? -1) - (a.persen_negatif ?? -1),
          ),
          tren: { semua: trenBulanan(ini, r.dari, r.sampai, titikTren(null)), per_aspek: perAspek },
          perlu_perhatian: perluPerhatian(kelompokPerhatian(db, ini, lalu), lalu).slice(0, 8),
          heatmap: heatmap(db, ini),
          ulasan_negatif: ini
            .filter((u) => u.aspek.some((a) => a.sentimen === 'negative'))
            .sort(turunMenurut('tanggal_ulasan'))
            .slice(0, 5)
            .map((u) => {
              const k = db.kantor.find((x) => x.id === u.kantor_id);
              return {
                id: u.id,
                sumber: u.sumber,
                kantor: { id: k.id, nama: k.nama },
                rating: u.rating ?? null,
                cuplikan: potong(u.teks ?? '', 160),
                aspek_negatif: u.aspek.filter((a) => a.sentimen === 'negative').map((a) => a.aspek),
                tanggal_ulasan: u.tanggal_ulasan,
              };
            }),
        },
      };
    },
  },
  {
    kode: 'A-21',
    method: 'GET',
    path: '/admin/ringkasan/status',
    peran: 'PAS',
    jalankan: ({ db, admin }) => {
      const aktif = pekerjaanBerjalan(db);
      const perbarui = db.pekerjaan.find(
        (p) => p.jenis === 'perbarui_data' && p.status === 'selesai',
      );
      const analisis = db.pekerjaan.find(
        (p) => p.jenis === 'analisis' && ['selesai', 'gagal'].includes(p.status),
      );
      return {
        data: {
          data_diperbarui_pada: db.infoDiperbarui,
          perbarui_terakhir: perbarui
            ? {
                pekerjaan_id: perbarui.id,
                selesai: perbarui.selesai,
                review_baru: perbarui.ringkasan.review_baru,
                review_hilang: perbarui.ringkasan.review_hilang,
              }
            : null,
          analisis_terakhir: analisis
            ? {
                pekerjaan_id: analisis.id,
                selesai: analisis.selesai,
                pemicu: analisis.pemicu,
                status: analisis.status,
              }
            : null,
          perlu_dianalisis: perluDianalisis(db).length,
          pekerjaan_aktif: aktif ? bentukPekerjaan(db, aktif) : null,
          antrean: admin.peran === 'pemantau' ? null : antrean(db),
        },
      };
    },
  },
  {
    kode: 'A-22',
    method: 'GET',
    path: '/admin/wilayah',
    peran: 'PAS',
    jalankan: ({ db, query }) => {
      const { filter, ini, lalu } = filterAnalisis(db, query);
      return {
        data: {
          filter,
          kota: {
            jumlah_ulasan: ini.length,
            rating_rata: angkaRating(ini, lalu),
            persen_negatif: angkaNegatif(ini, lalu),
            aspek: KODE_10.map((kode) => sebutanAspek(kode, ini, lalu)),
          },
          kecamatan: KECAMATAN.map((kec) => dataKecamatan(db, kec, ini, lalu)),
        },
      };
    },
  },
  {
    kode: 'A-23',
    method: 'GET',
    path: '/admin/wilayah/:id',
    peran: 'PAS',
    jalankan: ({ db, params, query }) => {
      const kec = cariKecamatan(params.id);
      if (!kec) throw G.tidakDitemukan('Kecamatan tidak ditemukan.');
      const aspek = pilihan(query, 'aspek', KODE_10, 'pelayanan_petugas_staf');
      const { filter, ini, lalu } = filterAnalisis(db, query);
      const data = dataKecamatan(db, kec, ini, lalu);
      const semuaKec = dariKecamatan(db, ulasanTampil(db), kec.id);
      const awal12 = rentangPeriode('12b', db.jam()).dari;
      return {
        data: {
          filter,
          kecamatan: data,
          banding_kota: KODE_10.map((kode, i) => {
            const skor = data.aspek[i].skor;
            const kota = skorDari(hitungSebutan(ini, kode));
            return {
              aspek: kode,
              skor,
              skor_kota: kota,
              di_atas_kota: skor === null || kota === null ? null : skor >= kota,
            };
          }),
          tren_negatif: trenBulanan(
            semuaKec.filter((u) => Date.parse(u.tanggal_ulasan) >= awal12),
            awal12,
            db.jam(),
            titikTren(aspek),
          ),
          kantor_terendah: kantorTampil(db)
            .filter((k) => k.kecamatan_id === kec.id)
            .map((k) => {
              const h = hitungSebutan(dariKantor(ini, k.id), aspek);
              return {
                id: k.id,
                nama: k.nama,
                skor: skorDari(h),
                n: h.positif + h.netral + h.negatif,
              };
            })
            .filter((k) => k.skor !== null)
            .sort((a, b) => a.skor - b.skor)
            .slice(0, 3),
        },
      };
    },
  },
  {
    kode: 'A-24',
    method: 'GET',
    path: '/admin/aspek/:aspek',
    peran: 'PAS',
    jalankan: ({ db, params, query }) => {
      const kode = params.aspek;
      if (!KODE_11.includes(kode)) throw G.tidakDitemukan('Aspek tidak dikenal.');
      const { filter, ini, lalu, r } = filterAnalisis(db, query);
      const skorSemua = KODE_10.map((k) => ({ k, s: skorDari(hitungSebutan(ini, k)) ?? -1 })).sort(
        (a, b) => b.s - a.s,
      );
      const h = hitungSebutan(ini, kode);
      const hLalu = lalu ? hitungSebutan(lalu, kode) : null;
      const perKantor = kantorTampil(db)
        .map((k) => {
          const s = sebutanAspek(kode, dariKantor(ini, k.id), lalu ? dariKantor(lalu, k.id) : null);
          const urut = s.n ? ((s.skor ?? 50) * s.n + 5 * 50) / (s.n + 5) : null;
          return {
            id: k.id,
            nama: k.nama,
            kecamatan_id: k.kecamatan_id,
            skor: s.skor,
            n: s.n,
            perubahan: s.perubahan,
            urut,
          };
        })
        .filter((k) => k.skor !== null);
      const tanpaUrut = ({ urut: _u, ...sisa }) => sisa;
      const contoh = (sentimen, n) =>
        ini
          .filter((u) => u.aspek.some((a) => a.aspek === kode && a.sentimen === sentimen))
          .sort(turunMenurut('tanggal_ulasan'))
          .slice(0, n)
          .map((u) => bentukUlasanContoh(db, u));
      const perSumber = (s) => {
        const hs = hitungSebutan(
          ini.filter((u) => u.sumber === s),
          kode,
        );
        return { skor: skorDari(hs), n: hs.positif + hs.netral + hs.negatif };
      };
      return {
        data: {
          filter,
          aspek: kode,
          kpi: {
            skor: angka(
              skorDari(h),
              h.positif + h.netral + h.negatif,
              hLalu ? skorDari(hLalu) : null,
            ),
            persen_negatif: angkaNegatif(ini, lalu, kode),
            jumlah_sebutan: h.positif + h.netral + h.negatif,
            peringkat: kode === 'lainnya' ? null : skorSemua.findIndex((x) => x.k === kode) + 1,
          },
          tren: trenBulanan(ini, r.dari, r.sampai, (bulanIni) => {
            const hb = hitungSebutan(bulanIni, kode);
            return { ...hb, skor: skorDari(hb) };
          }),
          per_kecamatan: KECAMATAN.map((kec) => {
            const hk = hitungSebutan(dariKecamatan(db, ini, kec.id), kode);
            return {
              kecamatan_id: kec.id,
              nama: kec.nama,
              skor: skorDari(hk),
              n: hk.positif + hk.netral + hk.negatif,
            };
          }).sort((a, b) => (b.skor ?? -1) - (a.skor ?? -1)),
          terendah: [...perKantor]
            .sort((a, b) => a.urut - b.urut)
            .slice(0, 10)
            .map(tanpaUrut),
          tertinggi: [...perKantor]
            .sort((a, b) => b.urut - a.urut)
            .slice(0, 10)
            .map(tanpaUrut),
          contoh: { negatif: contoh('negative', 5), positif: contoh('positive', 3) },
          per_sumber: { google: perSumber('google_maps'), web: perSumber('web') },
        },
      };
    },
  },
  {
    kode: 'A-25',
    method: 'GET',
    path: '/admin/kantor-pos',
    peran: 'PAS',
    jalankan: ({ db, query, admin }) => {
      const { ini, lalu } = filterAnalisis(db, query);
      const aspek = query.get('aspek') ? pilihan(query, 'aspek', KODE_10, null) : null;
      const urut = pilihan(query, 'urut', Object.keys(URUT_KANTOR), 'negatif');
      const kec = query.get('kecamatan') ? cariKecamatan(query.get('kecamatan')) : null;
      if (query.get('kecamatan') && !kec) throw G.tidakValid('Kecamatan tidak dikenal.');
      const q = (query.get('q') ?? '').toLowerCase();
      const baris = barisKantor(db, ini, lalu, aspek, admin)
        .filter((b) => !kec || b.kecamatan_id === kec.id)
        .filter((b) => !q || b.nama.toLowerCase().includes(q))
        .sort(
          (a, b) =>
            Number(b.data_cukup) - Number(a.data_cukup) || URUT_KANTOR[urut](a, b) || a.id - b.id,
        );
      return { data: baris, meta: { berikutnya: null, batas: baris.length } };
    },
  },
  {
    kode: 'A-26',
    method: 'GET',
    path: '/admin/kantor-pos/:id/analisis',
    peran: 'PAS',
    jalankan: ({ db, params, query, admin }) => {
      const k = cariKantor(db, params.id);
      const { filter, ini, lalu, r } = filterAnalisis(db, query);
      const daftar = dariKantor(ini, k.id);
      const daftarLalu = lalu ? dariKantor(lalu, k.id) : null;
      const kecUlasan = dariKecamatan(db, ini, k.kecamatan_id);
      const baris = barisKantor(db, ini, lalu, null, admin);
      const milik = baris.find((b) => b.id === k.id);
      const target = db.target.find((t) => t.kantor_id === k.id);
      const sebaran = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      daftar
        .filter((u) => u.rating)
        .forEach((u) => {
          sebaran[u.rating] += 1;
        });
      return {
        data: {
          filter,
          kantor: {
            id: k.id,
            nama: k.nama,
            alamat: k.alamat,
            kecamatan_id: k.kecamatan_id,
            foto_url: k.foto_url,
            disembunyikan: Boolean(k.disembunyikan_pada),
            // D-278: Place ID dan "data diperbarui" untuk kepala detail
            place_id: target?.place_id ?? null,
            terakhir_discrape_pada: k.terakhir_discrape_pada,
          },
          // D-278: penanda sama dengan A-25; kantor disembunyikan tidak ada di A-25
          penanda: milik?.penanda ?? {
            perlu_perhatian: false,
            ada_laporan:
              admin.peran === 'pemantau'
                ? null
                : db.laporanTempat.some(
                    (l) =>
                      l.kantor_id === k.id && db.jam() - Date.parse(l.dibuat_pada) < 30 * HARI_MS,
                  ),
            target_nonaktif: !target?.aktif,
          },
          kpi: {
            rating_rata: angkaRating(daftar, daftarLalu),
            jumlah_ulasan: daftar.length,
            persen_negatif: angkaNegatif(daftar, daftarLalu),
            peringkat_kecamatan: {
              nilai: milik?.peringkat_kecamatan ?? null,
              dari: baris.filter((b) => b.data_cukup && b.kecamatan_id === k.kecamatan_id).length,
            },
            peringkat_kota: {
              nilai: milik?.peringkat_kota ?? null,
              dari: baris.filter((b) => b.data_cukup).length,
            },
          },
          aspek: KODE_10.map((kode) => ({
            ...sebutanAspek(kode, daftar, daftarLalu),
            skor_kecamatan: skorDari(hitungSebutan(kecUlasan, kode)),
            skor_kota: skorDari(hitungSebutan(ini, kode)),
          })),
          tren: trenBulanan(daftar, r.dari, r.sampai, (bulanIni) => {
            const hb = hitungSebutan(bulanIni);
            const berbintang = bulanIni.filter((u) => u.rating);
            return {
              persen_negatif: persenNegatif(hb),
              rating_rata: berbintang.length
                ? Math.round(
                    (berbintang.reduce((s, u) => s + u.rating, 0) / berbintang.length) * 10,
                  ) / 10
                : null,
              n: hb.positif + hb.netral + hb.negatif,
            };
          }),
          sebaran_bintang: sebaran,
          google: { skor: k.skor_google, jumlah_ulasan: k.jumlah_review_google },
          ulasan_negatif: daftar
            .filter((u) => u.aspek.some((a) => a.sentimen === 'negative'))
            .sort(turunMenurut('tanggal_ulasan'))
            .slice(0, 5)
            .map((u) => bentukUlasanContoh(db, u)),
          laporan_tempat:
            admin.peran === 'pemantau'
              ? null
              : db.laporanTempat
                  .filter((l) => l.kantor_id === k.id)
                  .sort(turunMenurut('dibuat_pada'))
                  .slice(0, 20)
                  .map((l) => bentukLaporanTempat(db, l)),
        },
      };
    },
  },
  {
    kode: 'A-27',
    method: 'GET',
    path: '/admin/kantor-pos/:id/riwayat',
    peran: 'PAS',
    jalankan: ({ db, params, query }) => {
      const k = cariKantor(db, params.id);
      const baris = db.pekerjaanTempat
        .filter((r) => r.kantor_id === k.id)
        .map((r) => ({ r, job: db.pekerjaan.find((p) => p.id === r.pekerjaan_id) }))
        .sort((a, b) => (a.job.mulai < b.job.mulai ? 1 : -1));
      const { isi, meta } = halaman(baris, query, 20);
      return {
        data: isi.map(({ r, job }) => ({
          pekerjaan: { id: job.id, mulai: job.mulai, selesai: job.selesai, status: job.status },
          tempat: bentukTempatRun(db, r),
        })),
        meta,
      };
    },
  },
  {
    kode: 'A-28',
    method: 'GET',
    path: '/admin/ekspor/data',
    peran: 'PAS',
    jalankan: ({ db, query, admin }) => {
      const e = ekspor(db, query, admin);
      if (e.cakupan === 'ulasan') throw G.tidakValid('cakupan=ulasan hanya untuk Excel.');
      const contohN = Math.min(5, Math.max(0, Number(query.get('contoh') ?? 3) || 0));
      return {
        data: {
          info: {
            cakupan: e.cakupan,
            id: e.id || null,
            label_cakupan: e.label,
            nama_berkas: e.namaBerkas,
            filter: e.f.filter,
            dibuat_pada: sekarangIso(db),
            data_diperbarui_pada: db.infoDiperbarui,
            pembuat: admin.nama,
            versi_analisis: VERSI_ANALISIS,
          },
          kpi: kpiKota(db, e.ini, e.lalu, kantorTampil(db)),
          aspek: KODE_10.map((kode) => sebutanAspek(kode, e.ini, e.lalu)),
          wilayah: e.wilayah,
          perlu_perhatian: perluPerhatian(kelompokPerhatian(db, e.ini, e.lalu), e.lalu).slice(0, 8),
          tren: trenBulanan(e.ini, e.f.r.dari, e.f.r.sampai, titikTren(null)),
          contoh_negatif: KODE_10.map((kode) => ({
            aspek: kode,
            ulasan: e.ini
              .filter((u) => u.aspek.some((a) => a.aspek === kode && a.sentimen === 'negative'))
              .sort(turunMenurut('tanggal_ulasan'))
              .slice(0, contohN)
              .map((u) => bentukUlasanContoh(db, u)),
          })),
        },
      };
    },
  },
  {
    kode: 'A-29',
    method: 'GET',
    path: '/admin/ekspor/excel',
    peran: 'PAS',
    jalankan: ({ db, query, admin }) => {
      const e = ekspor(db, query, admin);
      return {
        berkas: {
          nama: `${e.namaBerkas}.xlsx`,
          jenis: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          isi: `Berkas Excel tiruan (MSW). Excel sungguhan dibuat backend.\nCakupan: ${e.label}\n`,
        },
      };
    },
  },

  // ---------- 5. Jelajah ulasan dan moderasi ----------
  {
    kode: 'A-40',
    method: 'GET',
    path: '/admin/ulasan',
    peran: 'PAS',
    jalankan: ({ db, query }) => {
      const sumber = pilihan(query, 'sumber', ['semua', 'google', 'web'], 'semua');
      const r = query.get('periode')
        ? rentangPeriode(pilihan(query, 'periode', ['30h', '90h', '12b', 'semua'], '12b'), db.jam())
        : { dari: null, sampai: db.jam() };
      const daftarId = (nama) =>
        query.get(nama) ? new Set(query.get(nama).split(',').map(Number)) : null;
      const kantor = daftarId('kantor');
      const kec = daftarId('kecamatan');
      const bintang = daftarId('bintang');
      const aspek = query.get('aspek') ? pilihan(query, 'aspek', KODE_11, null) : null;
      const sentimen = query.get('sentimen')
        ? pilihan(query, 'sentimen', ['positive', 'negative', 'neutral'], null)
        : null;
      // sentimen tanpa aspek = ulasan yang punya minimal satu sebutan bersentimen itu (Q1 6.6)
      const analisis = query.get('analisis')
        ? pilihan(query, 'analisis', ['selesai', 'belum', 'gagal', 'tanpa_aspek'], null)
        : null;
      const tampil = pilihan(query, 'tampil', ['tampil', 'disembunyikan', 'hilang'], 'tampil');
      const urut = pilihan(query, 'urut', ['terbaru', 'terlama', 'bintang_terendah'], 'terbaru');
      const q = (query.get('q') ?? '').toLowerCase();
      if (q.length > 100) throw G.validasi([['q', 'Kata kunci maksimal 100 karakter.']]);
      const pekerjaan = query.get('pekerjaan') ? Number(query.get('pekerjaan')) : null;
      const dari = query.get('dari') ? Date.parse(`${query.get('dari')}T00:00:00+07:00`) : r.dari;
      const sampai = query.get('sampai')
        ? Date.parse(`${query.get('sampai')}T23:59:59+07:00`)
        : r.sampai;
      const hasil = db.ulasan
        .filter((u) => statusTampil(u) === tampil)
        .filter(
          (u) => sumber === 'semua' || u.sumber === (sumber === 'web' ? 'web' : 'google_maps'),
        )
        .filter((u) => !kantor || kantor.has(u.kantor_id))
        .filter((u) => !kec || kec.has(db.kantor.find((k) => k.id === u.kantor_id).kecamatan_id))
        .filter((u) => !bintang || bintang.has(u.rating))
        .filter(
          (u) =>
            (!aspek && !sentimen) ||
            u.aspek.some(
              (a) => (!aspek || a.aspek === aspek) && (!sentimen || a.sentimen === sentimen),
            ),
        )
        .filter((u) => !analisis || statusAnalisis(u) === analisis)
        .filter((u) => !pekerjaan || u.analisis?.pekerjaan_id === pekerjaan)
        .filter((u) => !q || (u.teks ?? '').toLowerCase().includes(q))
        .filter((u) => {
          const t = Date.parse(u.tanggal_ulasan);
          return (dari === null || t >= dari) && t <= sampai;
        })
        .sort(
          urut === 'terlama'
            ? (a, b) => (a.tanggal_ulasan < b.tanggal_ulasan ? -1 : 1)
            : urut === 'bintang_terendah'
              ? (a, b) => (a.rating ?? 9) - (b.rating ?? 9) || turunMenurut('tanggal_ulasan')(a, b)
              : turunMenurut('tanggal_ulasan'),
        );
      const { isi, meta } = halaman(hasil, query, 50);
      return {
        data: isi.map((u) => bentukUlasanAdmin(db, u)),
        meta: { ...meta, jumlah_total: hasil.length },
      };
    },
  },
  {
    kode: 'A-45',
    method: 'GET',
    path: '/admin/ulasan-disembunyikan',
    peran: 'AS',
    jalankan: ({ db, query }) => {
      const hanyaTinjau = query.get('perlu_tinjau') === '1';
      const daftar = db.ulasan
        .filter((u) => u.disembunyikan_admin_pada)
        .filter((u) => !hanyaTinjau || u.diedit_setelah_disembunyikan_pada)
        .sort(
          (a, b) =>
            Number(Boolean(b.diedit_setelah_disembunyikan_pada)) -
              Number(Boolean(a.diedit_setelah_disembunyikan_pada)) ||
            turunMenurut('disembunyikan_admin_pada')(a, b),
        );
      const { isi, meta } = halaman(daftar, query, 20);
      return {
        data: isi.map((u) => ({
          ...bentukUlasanAdmin(db, u),
          disembunyikan: infoDisembunyikan(db, u),
          diedit_pada: u.diedit_setelah_disembunyikan_pada ?? null,
          teks: u.teks ?? null,
          teks_lama: u.diedit_setelah_disembunyikan_pada
            ? (u.teks_saat_disembunyikan ?? null)
            : null,
        })),
        meta: { ...meta, jumlah_perlu_tinjau: perluTinjau(db).length },
      };
    },
  },
  {
    kode: 'A-41',
    method: 'GET',
    path: '/admin/ulasan/:id',
    peran: 'PAS',
    jalankan: ({ db, params, admin }) => ({
      data: bentukUlasanDetail(db, cariUlasan(db, params.id), admin),
    }),
  },
  {
    kode: 'A-42',
    method: 'POST',
    path: '/admin/ulasan/:id/sembunyikan',
    peran: 'AS',
    jalankan: ({ db, params, body, admin }) => {
      const u = cariUlasan(db, params.id);
      const alasan = periksaAlasan(body, ALASAN_ULASAN);
      if (u.disembunyikan_admin_pada) {
        throw galat(409, 'KEADAAN_BERUBAH', 'Ulasan ini sudah disembunyikan.');
      }
      Object.assign(u, {
        disembunyikan_admin_pada: sekarangIso(db),
        disembunyikan_oleh: admin.id,
        alasan_disembunyikan: alasan.teks,
        teks_saat_disembunyikan: u.teks,
      });
      tandaiLaporanDitinjau(db, u.id, admin.id);
      kirimNotifUlasan(db, u, 'ulasan_disembunyikan', alasan.teks);
      catatLog(db, admin.id, 'sembunyikan_ulasan', 'review', u.id, {
        alasan: alasan.kode,
        keterangan: alasan.keterangan,
      });
      return { data: bentukUlasanAdmin(db, u) };
    },
  },
  {
    kode: 'A-43',
    method: 'POST',
    path: '/admin/ulasan/:id/munculkan',
    peran: 'AS',
    jalankan: ({ db, params, admin }) => {
      const u = cariUlasan(db, params.id);
      if (!u.disembunyikan_admin_pada) {
        throw galat(409, 'KEADAAN_BERUBAH', 'Ulasan ini sudah tampil.');
      }
      Object.assign(u, {
        disembunyikan_admin_pada: null,
        disembunyikan_oleh: null,
        alasan_disembunyikan: null,
        diedit_setelah_disembunyikan_pada: null,
        teks_saat_disembunyikan: null,
      });
      tandaiLaporanDitinjau(db, u.id, admin.id);
      kirimNotifUlasan(db, u, 'ulasan_dimunculkan');
      catatLog(db, admin.id, 'munculkan_ulasan', 'review', u.id);
      return { data: bentukUlasanAdmin(db, u) };
    },
  },
  {
    kode: 'A-44',
    method: 'POST',
    path: '/admin/ulasan/:id/tetap-sembunyikan',
    peran: 'AS',
    jalankan: ({ db, params, body, admin }) => {
      const u = cariUlasan(db, params.id);
      if (!u.disembunyikan_admin_pada || !u.diedit_setelah_disembunyikan_pada) {
        throw galat(409, 'KEADAAN_BERUBAH', 'Ulasan ini tidak menunggu tinjauan.');
      }
      let rincian = null;
      if (body?.alasan) {
        const alasan = periksaAlasan(body, ALASAN_ULASAN);
        u.alasan_disembunyikan = alasan.teks;
        rincian = { alasan: alasan.kode, keterangan: alasan.keterangan };
      }
      u.diedit_setelah_disembunyikan_pada = null;
      u.teks_saat_disembunyikan = u.teks;
      catatLog(db, admin.id, 'tetap_sembunyikan_ulasan', 'review', u.id, rincian);
      return { data: bentukUlasanAdmin(db, u) };
    },
  },
  {
    kode: 'A-46',
    method: 'GET',
    path: '/admin/laporan-ulasan',
    peran: 'AS',
    jalankan: ({ db, query }) => {
      const ditinjau = pilihan(query, 'ditinjau', ['belum', 'sudah', 'semua'], 'belum');
      const urut = pilihan(query, 'urut', ['jumlah', 'terbaru'], 'jumlah');
      const per = new Map();
      db.laporanUlasan.forEach((l) => {
        if (!per.has(l.review_id)) per.set(l.review_id, []);
        per.get(l.review_id).push(l);
      });
      const kelompok = [...per.entries()]
        .map(([reviewId, laporan]) => {
          const u = db.ulasan.find((x) => x.id === reviewId);
          const hitung = perAlasan(laporan);
          return {
            ulasan: bentukUlasanAdmin(db, u),
            jumlah_laporan: laporan.length,
            belum_ditinjau: laporan.filter((l) => !l.ditinjau_pada).length,
            alasan_terbanyak: Object.entries(hitung).sort((a, b) => b[1] - a[1])[0][0],
            per_alasan: hitung,
            laporan_terakhir_pada: laporan
              .map((l) => l.dibuat_pada)
              .sort()
              .at(-1),
          };
        })
        .filter((k) =>
          ditinjau === 'semua'
            ? true
            : ditinjau === 'belum'
              ? k.belum_ditinjau > 0
              : k.belum_ditinjau === 0,
        )
        .sort(
          urut === 'terbaru'
            ? turunMenurut('laporan_terakhir_pada')
            : (a, b) =>
                b.jumlah_laporan - a.jumlah_laporan || turunMenurut('laporan_terakhir_pada')(a, b),
        );
      const { isi, meta } = halaman(kelompok, query, 20);
      return {
        data: isi,
        meta: {
          ...meta,
          jumlah_7_hari: db.laporanUlasan.filter(
            (l) => db.jam() - Date.parse(l.dibuat_pada) < 7 * HARI_MS,
          ).length,
        },
      };
    },
  },
  {
    kode: 'A-47',
    method: 'GET',
    path: '/admin/laporan-ulasan/:reviewId',
    peran: 'AS',
    jalankan: ({ db, params, admin }) => {
      const u = cariUlasan(db, params.reviewId);
      return {
        data: {
          ulasan: bentukUlasanDetail(db, u, admin),
          laporan: laporanDari(db, u.id)
            .sort(turunMenurut('dibuat_pada'))
            .map((l) => bentukLaporanUlasan(db, l)),
        },
      };
    },
  },
  {
    kode: 'A-48',
    method: 'POST',
    path: '/admin/laporan-ulasan/:reviewId/ditinjau',
    peran: 'AS',
    jalankan: ({ db, params, admin }) => {
      const u = cariUlasan(db, params.reviewId);
      tandaiLaporanDitinjau(db, u.id, admin.id);
      catatLog(db, admin.id, 'tandai_laporan_ditinjau', 'review', u.id);
      return { status: 204 };
    },
  },
  {
    kode: 'A-49',
    method: 'GET',
    path: '/admin/laporan-tempat',
    peran: 'AS',
    jalankan: ({ db, query }) => {
      const ditinjau = pilihan(query, 'ditinjau', ['belum', 'sudah', 'semua'], 'belum');
      const jenis = query.get('jenis');
      const daftar = db.laporanTempat
        .filter((l) => !jenis || l.jenis === jenis)
        .filter((l) =>
          ditinjau === 'semua'
            ? true
            : ditinjau === 'belum'
              ? !l.ditinjau_pada
              : Boolean(l.ditinjau_pada),
        )
        .sort(turunMenurut('dibuat_pada'));
      const { isi, meta } = halaman(daftar, query, 20);
      return { data: isi.map((l) => bentukLaporanTempat(db, l)), meta };
    },
  },
  {
    kode: 'A-50',
    method: 'POST',
    path: '/admin/laporan-tempat/:id/ditinjau',
    peran: 'AS',
    jalankan: ({ db, params, admin }) => {
      const l = db.laporanTempat.find((x) => x.id === Number(params.id));
      if (!l) throw G.tidakDitemukan('Laporan tidak ditemukan.');
      if (!l.ditinjau_pada)
        Object.assign(l, { ditinjau_pada: sekarangIso(db), ditinjau_oleh: admin.id });
      catatLog(db, admin.id, 'tandai_laporan_ditinjau', 'laporan_tempat', l.id);
      return { status: 204 };
    },
  },
  {
    kode: 'A-51',
    method: 'GET',
    path: '/admin/laporan-saran',
    peran: 'AS',
    jalankan: ({ db, query }) => {
      const dibalas = pilihan(query, 'dibalas', ['belum', 'sudah', 'semua'], 'semua');
      const topik = query.get('topik');
      const daftar = db.laporanSaran
        .map((l) => ({ l, balasan: db.balasan.filter((b) => b.laporan_saran_id === l.id) }))
        .filter(({ l }) => !topik || l.topik === topik)
        .filter(({ balasan }) =>
          dibalas === 'semua'
            ? true
            : dibalas === 'belum'
              ? balasan.length === 0
              : balasan.length > 0,
        )
        .sort((a, b) => (a.l.dibuat_pada < b.l.dibuat_pada ? 1 : -1));
      const { isi, meta } = halaman(daftar, query, 20);
      return {
        data: isi.map(({ l, balasan }) => ({
          id: l.id,
          nomor_tiket: nomorTiket(l.id),
          topik: l.topik,
          pelapor: refPengguna(db, l.pengguna_id),
          cuplikan: potong(l.pesan, 80),
          dibuat_pada: l.dibuat_pada,
          jumlah_balasan: balasan.length,
          balasan_terakhir_pada:
            balasan
              .map((b) => b.dibuat_pada)
              .sort()
              .at(-1) ?? null,
        })),
        meta,
      };
    },
  },
  {
    kode: 'A-52',
    method: 'GET',
    path: '/admin/laporan-saran/:id',
    peran: 'AS',
    jalankan: ({ db, params }) => {
      const l = db.laporanSaran.find((x) => x.id === Number(params.id));
      if (!l) throw G.tidakDitemukan('Laporan tidak ditemukan.');
      const p = db.pengguna.find((x) => x.id === l.pengguna_id);
      return {
        data: {
          id: l.id,
          nomor_tiket: nomorTiket(l.id),
          topik: l.topik,
          pesan: l.pesan,
          dibuat_pada: l.dibuat_pada,
          pelapor: { id: p.id, nama_tampilan: p.nama_tampilan, email: p.email },
          balasan: db.balasan
            .filter((b) => b.laporan_saran_id === l.id)
            .sort((a, b) => (a.dibuat_pada < b.dibuat_pada ? -1 : 1))
            .map((b) => bentukBalasan(db, b)),
        },
      };
    },
  },
  {
    kode: 'A-53',
    method: 'POST',
    path: '/admin/laporan-saran/:id/balasan',
    peran: 'AS',
    jalankan: ({ db, params, body, admin, kunci }) => {
      const l = db.laporanSaran.find((x) => x.id === Number(params.id));
      if (!l) throw G.tidakDitemukan('Laporan ini sudah tidak ada.');
      const lama = kunci && db.balasan.find((b) => b.kunci_idempoten === kunci);
      if (lama) return { status: 201, data: bentukBalasan(db, lama) };
      const judul = typeof body?.judul === 'string' ? body.judul.trim() : '';
      const isi = typeof body?.isi === 'string' ? body.isi.trim() : '';
      const salah = [];
      if (judul.length < 5 || judul.length > 120) salah.push(['judul', 'Judul 5–120 karakter.']);
      if (isi.length < 10 || isi.length > 2000) salah.push(['isi', 'Isi 10–2000 karakter.']);
      if (/\[[^\]]*\]/.test(`${judul} ${isi}`)) {
        salah.push(['isi', 'Lengkapi dulu bagian dalam tanda [ … ].']);
      }
      if (salah.length) throw G.validasi(salah);
      db.idBerikut.laporan += 1;
      const b = {
        id: db.idBerikut.laporan,
        laporan_saran_id: l.id,
        admin_id: admin.id,
        judul,
        isi,
        dibuat_pada: sekarangIso(db),
        kunci_idempoten: kunci ?? null,
      };
      db.balasan.push(b);
      db.idBerikut.notifikasi += 1;
      db.notifikasi.push({
        id: db.idBerikut.notifikasi,
        pengguna_id: l.pengguna_id,
        jenis: 'balasan_laporan',
        isi: `Tim PosSemar membalas laporan Anda tentang ${labelTopik(l.topik)}.`,
        tautan: `/profil/pesan/${b.id}`,
        sasaran_jenis: 'balasan_laporan',
        sasaran_id: b.id,
        dibaca_pada: null,
        dibuat_pada: b.dibuat_pada,
      });
      catatLog(db, admin.id, 'balas_laporan', 'laporan_saran', l.id);
      return { status: 201, data: bentukBalasan(db, b) };
    },
  },
  {
    kode: 'A-54',
    method: 'GET',
    path: '/admin/balasan-laporan',
    peran: 'AS',
    jalankan: ({ db, query }) => {
      const adminId = query.get('admin');
      const daftar = db.balasan
        .filter((b) => !adminId || b.admin_id === Number(adminId))
        .sort(turunMenurut('dibuat_pada'));
      const { isi, meta } = halaman(daftar, query, 20);
      const dibalasPertama = db.laporanSaran
        .map((l) => {
          const pertama = db.balasan
            .filter((b) => b.laporan_saran_id === l.id)
            .map((b) => Date.parse(b.dibuat_pada))
            .sort()[0];
          return pertama ? (pertama - Date.parse(l.dibuat_pada)) / 3600000 : null;
        })
        .filter((x) => x !== null);
      return {
        data: isi.map((b) => {
          const l = db.laporanSaran.find((x) => x.id === b.laporan_saran_id);
          return {
            id: b.id,
            dibuat_pada: b.dibuat_pada,
            admin: refAdmin(db, b.admin_id),
            penerima: refPengguna(db, l.pengguna_id),
            laporan: { id: l.id, nomor_tiket: nomorTiket(l.id), topik: l.topik },
            judul: b.judul,
            cuplikan: potong(b.isi.replace(/\s+/g, ' '), 160),
            dibaca_pada: dibacaPada(db, b.id),
          };
        }),
        meta: {
          ...meta,
          ringkasan: {
            terkirim_30_hari: db.balasan.filter(
              (b) => db.jam() - Date.parse(b.dibuat_pada) < 30 * HARI_MS,
            ).length,
            laporan_dibalas: db.laporanSaran.filter((l) =>
              db.balasan.some((b) => b.laporan_saran_id === l.id),
            ).length,
            laporan_total: db.laporanSaran.length,
            sudah_dibaca: db.balasan.filter((b) => dibacaPada(db, b.id)).length,
            rata_jam_balasan_pertama: dibalasPertama.length
              ? Math.round(
                  (dibalasPertama.reduce((s, x) => s + x, 0) / dibalasPertama.length) * 10,
                ) / 10
              : null,
          },
        },
      };
    },
  },

  // ---------- 6. Kantor pos dan target ----------
  {
    kode: 'A-60',
    method: 'GET',
    path: '/admin/data-kantor-pos',
    peran: 'AS',
    jalankan: ({ db, query }) => {
      const filter = query.get('filter')
        ? pilihan(
            query,
            'filter',
            [
              'tanpa_kecamatan',
              'jam_gagal',
              'ada_laporan',
              'target_nonaktif',
              'disembunyikan',
              'tidak_ditemukan',
            ],
            null,
          )
        : null;
      const q = (query.get('q') ?? '').toLowerCase();
      const cocok = {
        tanpa_kecamatan: (b) => b.kecamatan_id === null,
        jam_gagal: (b) => !b.jam_terbaca,
        ada_laporan: (b) => b.laporan_30_hari > 0,
        target_nonaktif: (b) => !b.target?.aktif,
        disembunyikan: (b) => b.disembunyikan !== null,
        tidak_ditemukan: (b) => b.hasil_scrape_terakhir === 'tidak_ditemukan',
      };
      const baris = db.kantor
        .map((k) => bentukKantorData(db, k))
        .filter((b) => !filter || cocok[filter](b))
        .filter((b) => !q || b.nama.toLowerCase().includes(q));
      return { data: baris, meta: { berikutnya: null, batas: baris.length } };
    },
  },
  {
    kode: 'A-61',
    method: 'PATCH',
    path: '/admin/data-kantor-pos/:id',
    peran: 'AS',
    jalankan: ({ db, params, body, admin }) => {
      const k = cariKantor(db, params.id);
      const salah = [];
      const ubah = {};
      if (body?.kecamatan_id !== undefined) {
        if (body.kecamatan_id !== null && !cariKecamatan(body.kecamatan_id))
          salah.push(['kecamatan_id', 'Kecamatan tidak dikenal.']);
        else if (body.kecamatan_id !== k.kecamatan_id) ubah.kecamatan_id = body.kecamatan_id;
      }
      ['lat', 'lng'].forEach((f) => {
        if (body?.[f] !== undefined) {
          if (typeof body[f] !== 'number') salah.push([f, 'Koordinat harus angka.']);
          else ubah[f] = body[f];
        }
      });
      if (body?.telepon !== undefined) {
        if (body.telepon !== null && String(body.telepon).length > 30)
          salah.push(['telepon', 'Maksimal 30 karakter.']);
        else ubah.telepon = body.telepon;
      }
      if (body?.alamat !== undefined) {
        if (body.alamat !== null && String(body.alamat).length > 300)
          salah.push(['alamat', 'Maksimal 300 karakter.']);
        else ubah.alamat = body.alamat;
      }
      if (body?.jam_operasional !== undefined) ubah.jam_operasional = body.jam_operasional;
      if (salah.length) throw G.validasi(salah);
      if ('kecamatan_id' in ubah) periksaKunciData(db);
      const lama = Object.fromEntries(Object.keys(ubah).map((f) => [f, k[f]]));
      Object.assign(k, ubah);
      catatLog(db, admin.id, 'ubah_kantor_pos', 'kantor_pos', k.id, { lama, baru: ubah });
      return { data: bentukKantorData(db, k) };
    },
  },
  {
    kode: 'A-62',
    method: 'POST',
    path: '/admin/data-kantor-pos/:id/sembunyikan',
    peran: 'AS',
    jalankan: ({ db, params, body, admin }) => {
      const k = cariKantor(db, params.id);
      const alasan = periksaAlasan(body, ALASAN_KANTOR);
      if (k.disembunyikan_pada)
        throw galat(409, 'KEADAAN_BERUBAH', 'Kantor pos ini sudah disembunyikan.');
      periksaKunciData(db);
      Object.assign(k, {
        disembunyikan_pada: sekarangIso(db),
        disembunyikan_oleh: admin.id,
        alasan_disembunyikan: alasan.teks,
      });
      const t = db.target.find((x) => x.kantor_id === k.id);
      if (t) t.aktif = false;
      catatLog(db, admin.id, 'sembunyikan_kantor_pos', 'kantor_pos', k.id, {
        alasan: alasan.kode,
        keterangan: alasan.keterangan,
      });
      return { data: bentukKantorData(db, k) };
    },
  },
  {
    kode: 'A-63',
    method: 'POST',
    path: '/admin/data-kantor-pos/:id/munculkan',
    peran: 'AS',
    jalankan: ({ db, params, admin }) => {
      const k = cariKantor(db, params.id);
      if (!k.disembunyikan_pada)
        throw galat(409, 'KEADAAN_BERUBAH', 'Kantor pos ini sudah tampil.');
      periksaKunciData(db);
      Object.assign(k, {
        disembunyikan_pada: null,
        disembunyikan_oleh: null,
        alasan_disembunyikan: null,
      });
      catatLog(db, admin.id, 'munculkan_kantor_pos', 'kantor_pos', k.id);
      return { data: bentukKantorData(db, k) };
    },
  },
  {
    kode: 'A-64',
    method: 'PATCH',
    path: '/admin/target/:kantorId',
    peran: 'AS',
    jalankan: ({ db, params, body, admin }) => {
      const t = db.target.find((x) => x.kantor_id === Number(params.kantorId));
      if (!t) throw G.tidakDitemukan('Target tidak ditemukan.');
      if (body?.catatan && String(body.catatan).length > 200) {
        throw G.validasi([['catatan', 'Catatan maksimal 200 karakter.']]);
      }
      periksaKunciData(db);
      const lama = { aktif: t.aktif, catatan: t.catatan };
      if (typeof body?.aktif === 'boolean') t.aktif = body.aktif;
      if (body?.catatan !== undefined) t.catatan = body.catatan || null;
      catatLog(db, admin.id, 'ubah_target', 'kantor_pos', t.kantor_id, {
        lama,
        baru: { aktif: t.aktif, catatan: t.catatan },
      });
      return { data: { place_id: t.place_id, aktif: t.aktif, catatan: t.catatan } };
    },
  },
  {
    kode: 'A-65',
    method: 'POST',
    path: '/admin/tambah-kantor',
    peran: 'AS',
    jalankan: ({ db, body, admin, kunci }) => {
      const sama = kunci && db.pekerjaan.find((p) => p.kunci_idempoten === kunci);
      if (sama) return { status: 202, data: bentukPekerjaan(db, sama) };
      let placeId = typeof body?.place_id === 'string' ? body.place_id.trim() : null;
      if (!placeId && typeof body?.tautan === 'string') {
        if (body.tautan.length > 2048) throw G.validasi([['tautan', 'Tautan terlalu panjang.']]);
        placeId = new URLSearchParams(body.tautan.split('?')[1] ?? '').get('query_place_id');
        if (!placeId) {
          throw G.validasi([
            ['tautan', 'Tautan ini tidak memuat Place ID. Salin Place ID-nya langsung.'],
          ]);
        }
      }
      if (!placeId || !/^(ChIJ|GhIJ)[A-Za-z0-9_-]{23}$/.test(placeId)) {
        throw G.validasi([['place_id', 'Place ID harus 27 karakter berawalan ChIJ atau GhIJ.']]);
      }
      if (db.target.some((t) => t.place_id === placeId))
        throw G.sudahAda('Place ID ini sudah jadi target.');
      const berjalan = pekerjaanBerjalan(db);
      if (berjalan) throw galatBerjalan(db, berjalan);
      const job = buatPekerjaan(db, 'tambah_kantor', {
        admin,
        kunci,
        lain: { batas_biaya_usd: 0.5, ringkasan: { nama: null, disimpan: false, kantor_id: null } },
        sim: { placeId },
      });
      catatLog(db, admin.id, 'tambah_kantor_pos', 'pekerjaan', job.id, { place_id: placeId });
      return { status: 202, data: bentukPekerjaan(db, job) };
    },
  },
  {
    kode: 'A-66',
    method: 'GET',
    path: '/admin/tambah-kantor/:pekerjaanId/pratinjau',
    peran: 'AS',
    jalankan: ({ db, params }) => {
      const job = cariPekerjaan(db, params.pekerjaanId);
      if (job.jenis !== 'tambah_kantor') throw G.tidakDitemukan('Pekerjaan tidak ditemukan.');
      if (job.status !== 'selesai' || !job.sim?.placeId) {
        throw galat(409, 'KEADAAN_BERUBAH', 'Run belum selesai atau sudah dibatalkan.');
      }
      return {
        data: {
          pekerjaan_id: job.id,
          place_id: job.sim.placeId,
          nama: 'Kantor Pos Contoh Baru',
          alamat: 'Jl. Contoh Baru No. 1',
          kategori: 'Kantor Pos',
          bukan_kantor_pos: false,
          lat: -7.0,
          lng: 110.42,
          kecamatan_saran_id: 12,
          jumlah_ulasan_google: 37,
          ulasan_terambil: 37,
          jam_operasional: db.kantor[0].jam_operasional,
          jam_operasional_teks: db.kantor[0].jam_operasional_teks,
          biaya_usd: job.biaya_usd,
        },
      };
    },
  },
  {
    kode: 'A-67',
    method: 'POST',
    path: '/admin/tambah-kantor/:pekerjaanId/simpan',
    peran: 'AS',
    jalankan: ({ db, params, body, admin }) => {
      const job = cariPekerjaan(db, params.pekerjaanId);
      if (job.jenis !== 'tambah_kantor' || job.status !== 'selesai' || job.ringkasan?.disimpan) {
        throw galat(409, 'KEADAAN_BERUBAH', 'Pratinjau ini tidak bisa disimpan lagi.');
      }
      const kec = body?.kecamatan_id === null ? null : cariKecamatan(body?.kecamatan_id);
      if (body?.kecamatan_id !== null && !kec)
        throw G.validasi([['kecamatan_id', 'Pilih kecamatan.']]);
      const id = Math.max(...db.kantor.map((k) => k.id)) + 1;
      const k = {
        ...db.kantor[0],
        id,
        nama: 'Kantor Pos Contoh Baru',
        alamat: 'Jl. Contoh Baru No. 1',
        kecamatan_id: kec?.id ?? null,
        lat: -7.0,
        lng: 110.42,
        disembunyikan_pada: null,
        terakhir_discrape_pada: sekarangIso(db),
      };
      db.kantor.push(k);
      db.target.push({ kantor_id: id, place_id: job.sim.placeId, aktif: true, catatan: null });
      job.ringkasan = { ...job.ringkasan, nama: k.nama, disimpan: true, kantor_id: id };
      catatLog(db, admin.id, 'tambah_kantor_pos', 'kantor_pos', id, { pekerjaan_id: job.id });
      return { status: 201, data: bentukKantorData(db, k) };
    },
  },

  // ---------- 7. Pekerjaan ----------
  {
    kode: 'A-70',
    method: 'POST',
    path: '/admin/perbarui-data',
    peran: 'AS',
    jalankan: ({ db, body, admin, kunci }) => {
      const sama = kunci && db.pekerjaan.find((p) => p.kunci_idempoten === kunci);
      if (sama) return { status: 202, data: bentukPekerjaan(db, sama) };
      const batas = body?.batas_biaya_usd ?? 4;
      if (typeof batas !== 'number' || batas < 0.5 || batas > 20) {
        throw G.validasi([['batas_biaya_usd', 'Batas biaya 0,50–20,00 USD.']]);
      }
      const berjalan = pekerjaanBerjalan(db);
      if (berjalan) throw galatBerjalan(db, berjalan);
      const terakhir = db.pekerjaan.find(
        (p) => p.jenis === 'perbarui_data' && p.status === 'selesai',
      );
      if (terakhir && db.jam() - Date.parse(terakhir.selesai) < HARI_MS && !body?.tetap_jalankan) {
        throw galat(409, 'JEDA_BELUM_LEWAT', 'Perbarui Data terakhir belum lewat 24 jam.', {
          run_terakhir_selesai: terakhir.selesai,
        });
      }
      const job = buatPekerjaan(db, 'perbarui_data', {
        admin,
        kunci,
        lain: { batas_biaya_usd: batas },
      });
      catatLog(db, admin.id, 'mulai_perbarui_data', 'pekerjaan', job.id, {
        batas_biaya_usd: batas,
      });
      return { status: 202, data: bentukPekerjaan(db, job) };
    },
  },
  {
    kode: 'A-71',
    method: 'GET',
    path: '/admin/perbarui-data/persiapan',
    peran: 'PAS',
    jalankan: ({ db }) => {
      pekerjaanBerjalan(db);
      const perbarui = db.pekerjaan
        .filter((p) => p.jenis === 'perbarui_data')
        .sort(turunMenurut('mulai'));
      const terakhir = perbarui.find((p) => p.status === 'selesai') ?? null;
      const cron = perbarui.find((p) => p.pemicu === 'cron' && p.status !== 'dilewati');
      const dasar = perbarui
        .filter((p) => p.status === 'selesai' && p.biaya_usd && p.jumlah_target)
        .slice(0, 3);
      const targetAktif = db.target.filter((x) => x.aktif).length;
      const bolehPada = terakhir ? Date.parse(terakhir.selesai) + HARI_MS : null;
      return {
        data: {
          target_aktif: targetAktif,
          run_terakhir: terakhir ? bentukPekerjaan(db, terakhir) : null,
          jeda_lewat: bolehPada === null || db.jam() >= bolehPada,
          boleh_mulai_pada: bolehPada === null ? null : iso(bolehPada),
          perkiraan_biaya: {
            maks_usd: dasar.length
              ? Math.round(
                  (dasar.reduce((s, p) => s + p.biaya_usd / p.jumlah_target, 0) / dasar.length) *
                    targetAktif *
                    100,
                ) / 100
              : null,
            dasar_run: dasar.length,
          },
          batas_bawaan_usd: 4,
          run_otomatis_berikutnya: cron ? iso(Date.parse(cron.mulai) + 14 * HARI_MS) : null,
        },
      };
    },
  },
  {
    kode: 'A-72',
    method: 'POST',
    path: '/admin/perbarui-data/:id/tempat/:kantorId/setujui',
    peran: 'AS',
    jalankan: ({ db, params, admin }) => {
      const induk = cariPekerjaan(db, params.id);
      const r = db.pekerjaanTempat.find(
        (x) => x.pekerjaan_id === induk.id && x.kantor_id === Number(params.kantorId),
      );
      if (!r || r.status !== 'ditahan')
        throw galat(409, 'KEADAAN_BERUBAH', 'Tempat ini tidak lagi ditahan.');
      const berjalan = pekerjaanBerjalan(db);
      if (berjalan) throw galatBerjalan(db, berjalan);
      const job = buatPekerjaan(db, 'persetujuan_tempat', {
        admin,
        lain: { ringkasan: { kantor_id: r.kantor_id } },
        sim: { induk: induk.id, kantorId: r.kantor_id },
      });
      catatLog(db, admin.id, 'setujui_tempat', 'kantor_pos', r.kantor_id, {
        pekerjaan_id: induk.id,
      });
      return { status: 202, data: bentukPekerjaan(db, job) };
    },
  },
  {
    kode: 'A-73',
    method: 'POST',
    path: '/admin/jalankan-analisis',
    peran: 'AS',
    jalankan: ({ db, body, admin, kunci }) => {
      const sama = kunci && db.pekerjaan.find((p) => p.kunci_idempoten === kunci);
      if (sama) return { status: 202, data: bentukPekerjaan(db, sama) };
      const mode = body?.mode ?? 'biasa';
      if (!['biasa', 'versi_lama'].includes(mode))
        throw G.validasi([['mode', 'Mode tidak dikenal.']]);
      const berjalan = pekerjaanBerjalan(db);
      if (berjalan) throw galatBerjalan(db, berjalan);
      const job = buatPekerjaan(db, 'analisis', { admin, kunci, lain: { ringkasan: { mode } } });
      catatLog(
        db,
        admin.id,
        mode === 'versi_lama' ? 'mulai_analisis_ulang' : 'mulai_analisis',
        'pekerjaan',
        job.id,
      );
      return { status: 202, data: bentukPekerjaan(db, job) };
    },
  },
  {
    kode: 'A-75',
    method: 'GET',
    path: '/admin/pekerjaan/aktif',
    peran: 'PAS',
    jalankan: ({ db }) => {
      const job = pekerjaanBerjalan(db);
      return { data: job ? bentukPekerjaan(db, job) : null };
    },
  },
  {
    kode: 'A-76',
    method: 'GET',
    path: '/admin/pekerjaan',
    peran: 'PAS',
    jalankan: ({ db, query }) => {
      const jenis = query.get('jenis');
      const status = query.get('status');
      pekerjaanBerjalan(db);
      const daftar = db.pekerjaan
        .filter((p) => !jenis || p.jenis === jenis)
        .filter((p) => !status || p.status === status)
        .sort(turunMenurut('mulai'));
      const { isi, meta } = halaman(daftar, query, 20);
      return { data: isi.map((p) => bentukPekerjaan(db, p)), meta };
    },
  },
  {
    kode: 'A-77',
    method: 'GET',
    path: '/admin/pekerjaan/:id',
    peran: 'PAS',
    jalankan: ({ db, params }) => {
      const job = cariPekerjaan(db, params.id);
      const dasar = bentukPekerjaan(db, job);
      const t = (db.jam() - Date.parse(job.mulai)) / 1000;
      const baris = db.pekerjaanTempat.filter((r) => r.pekerjaan_id === job.id);
      const scraping =
        ['perbarui_data', 'tambah_kantor'].includes(job.jenis) && job.sim
          ? (() => {
              const selesai = baris.filter((r) => r.status !== 'menunggu').length;
              const terambil = baris
                .filter((r) => r.terambil_pada)
                .sort(turunMenurut('terambil_pada'))[0];
              const kecepatan = t > 5 ? Math.round((selesai / ((t - 5) / 60)) * 10) / 10 : 0;
              return {
                tempat_selesai:
                  job.jenis === 'tambah_kantor' ? (job.status === 'selesai' ? 1 : 0) : selesai,
                tempat_total: job.jenis === 'tambah_kantor' ? 1 : baris.length,
                ulasan_terambil: baris.reduce((s, r) => s + (r.ulasan_terambil ?? 0), 0),
                kecepatan_per_menit: kecepatan,
                perkiraan_sisa_detik:
                  job.status === 'berjalan' ? Math.max(0, Math.round(95 - t)) : null,
                terakhir_masuk: terambil
                  ? {
                      kantor: {
                        id: terambil.kantor_id,
                        nama: db.kantor.find((k) => k.id === terambil.kantor_id).nama,
                      },
                      pada: terambil.terambil_pada,
                    }
                  : null,
                tanpa_kemajuan_menit: macetTiruan(db, job) ? 6 : 0,
                apify: {
                  status:
                    job.status === 'berjalan'
                      ? t < 65
                        ? 'RUNNING'
                        : 'SUCCEEDED'
                      : job.status === 'dibatalkan'
                        ? 'ABORTED'
                        : 'SUCCEEDED',
                  pesan:
                    job.status === 'berjalan' && t < 65
                      ? 'Mengambil ulasan tempat (contoh).'
                      : null,
                  run_id: `contohRun${job.id}`,
                  build: '0.0.0-contoh',
                  memori_mb: 1024,
                  timeout_detik: 3600,
                  mulai: job.mulai,
                  url_konsol: null,
                  event_berbayar: { 'place-scraped': selesai },
                },
              };
            })()
          : null;
      const analisis =
        job.jenis !== 'analisis'
          ? null
          : job.sim
            ? rincianAnalisis(db, job, t)
            : job.arsip
              ? rincianAnalisisArsip(db, job)
              : null;
      const sebelum =
        job.jenis === 'perbarui_data' && job.status === 'selesai'
          ? db.pekerjaan.find(
              (p) => p.jenis === 'perbarui_data' && p.status === 'selesai' && p.mulai < job.mulai,
            )
          : null;
      const selesaiDulu = db.pekerjaan
        .filter(
          (p) =>
            p.jenis === 'perbarui_data' && p.status === 'selesai' && p.biaya_usd && p.jumlah_target,
        )
        .slice(0, 3);
      return {
        data: {
          ...dasar,
          perkiraan_biaya:
            job.jenis === 'perbarui_data'
              ? {
                  maks_usd: selesaiDulu.length
                    ? Math.round(
                        (selesaiDulu.reduce((s, p) => s + p.biaya_usd / p.jumlah_target, 0) /
                          selesaiDulu.length) *
                          db.target.filter((x) => x.aktif).length *
                          100,
                      ) / 100
                    : null,
                  dasar_run: selesaiDulu.length,
                }
              : null,
          scraping: scraping ?? job.arsip?.scraping ?? null,
          analisis,
          tahap_mulai: tahapMulai(job, db.jam()),
          linimasa: job.sim?.linimasa ?? job.arsip?.linimasa ?? [],
          banding_run_sebelumnya: sebelum
            ? {
                pekerjaan_id: sebelum.id,
                review_baru: sebelum.ringkasan.review_baru,
                review_hilang: sebelum.ringkasan.review_hilang,
                biaya_usd: sebelum.biaya_usd,
              }
            : null,
        },
      };
    },
  },
  {
    kode: 'A-78',
    method: 'POST',
    path: '/admin/pekerjaan/:id/batal',
    peran: 'AS',
    jalankan: ({ db, params, admin, body }) => {
      const job = cariPekerjaan(db, params.id);
      const hasilTambah =
        job.jenis === 'tambah_kantor' && job.status === 'selesai' && !job.ringkasan?.disimpan;
      if (job.status === 'berjalan' || hasilTambah)
        catatLog(db, admin.id, 'batalkan_pekerjaan', 'pekerjaan', job.id);
      batalkan(db, job, { paksa: body?.paksa === true });
      return { data: bentukPekerjaan(db, job) };
    },
  },
  {
    kode: 'A-79',
    method: 'GET',
    path: '/admin/pekerjaan/:id/tempat',
    peran: 'PAS',
    jalankan: ({ db, params, query }) => {
      const job = cariPekerjaan(db, params.id);
      const status = query.get('status');
      const sejak = query.get('sejak') ? Date.parse(query.get('sejak')) : null;
      const baris = db.pekerjaanTempat
        .filter((r) => r.pekerjaan_id === job.id)
        .filter((r) => !status || r.status === status)
        .filter((r) => sejak === null || Date.parse(r.diubah_pada) > sejak)
        .sort(turunMenurut('diubah_pada'));
      return {
        data: baris.map((r) => bentukTempatRun(db, r)),
        meta: { waktu_server: sekarangIso(db) },
      };
    },
  },
  {
    kode: 'A-80',
    method: 'GET',
    path: '/admin/pekerjaan/:id/batch',
    peran: 'PAS',
    jalankan: ({ db, params }) => {
      const job = cariPekerjaan(db, params.id);
      if (job.jenis !== 'analisis') return { data: [] };
      if (!job.sim) {
        const t0 = Date.parse(job.mulai);
        return {
          data: (job.arsip?.batch ?? []).map((b) => ({
            pesan_error: null,
            ...b,
            status: b.gagal === b.jumlah ? 'gagal' : 'selesai',
            mulai: iso(t0 + b.no * 60000),
            selesai_pada: iso(t0 + b.no * 60000 + (b.durasi_detik ?? 30) * 1000),
          })),
        };
      }
      const mulai = Date.parse(job.mulai);
      const { sim } = job;
      return {
        data: Array.from({ length: sim.batchTotal }, (_, i) => {
          const no = i + 1;
          const awal = i * UKURAN_BATCH_CONTOH;
          const isi = sim.perlu.slice(awal, awal + UKURAN_BATCH_CONTOH);
          const jumlah = isi.length;
          const diproses = Math.max(0, Math.min(jumlah, sim.diproses - awal));
          const gagal = isi.slice(0, diproses).filter(({ u }) => sim.gagalId.has(u.id)).length;
          const aturan = isi.slice(0, diproses).filter(({ u }) => !u.teks).length;
          const dikirim = diproses > 0 || (sim.diproses === awal && job.tahap === 'menganalisis');
          const tuntas = diproses === jumlah;
          const status = tuntas
            ? gagal === jumlah
              ? 'gagal'
              : 'selesai'
            : dikirim && job.status === 'berjalan'
              ? 'berjalan'
              : 'menunggu';
          const diulang = no === BATCH_DIULANG && status !== 'menunggu';
          const t0 = mulai + (10 + DETIK_PER_BATCH * i) * 1000;
          return {
            no,
            jumlah,
            selesai: diproses - gagal,
            gagal,
            jalur_aturan: aturan,
            percobaan: status === 'menunggu' ? 0 : diulang ? (sim.batchGagal ? 3 : 2) : 1,
            status,
            mulai: status === 'menunggu' ? null : iso(t0),
            selesai_pada: tuntas ? iso(t0 + DETIK_PER_BATCH * 1000) : null,
            durasi_detik: tuntas ? DETIK_PER_BATCH : null,
            pesan_error: !diulang
              ? null
              : sim.batchGagal
                ? 'Batas waktu habis 3 kali; review batch ini ditandai gagal (contoh).'
                : 'Batas waktu habis, diulang 2/3 (contoh).',
          };
        }),
      };
    },
  },
  {
    kode: 'A-81',
    method: 'GET',
    path: '/admin/pekerjaan/:id/terbaru',
    peran: 'PAS',
    jalankan: ({ db, params }) => {
      const job = cariPekerjaan(db, params.id);
      const terbaru = job.jenis === 'analisis' ? (job.ringkasan?.terbaru ?? []) : [];
      return {
        data: [...terbaru].reverse().map((e) => {
          const u = db.ulasan.find((x) => x.id === e.review_id);
          const k = u && db.kantor.find((x) => x.id === u.kantor_id);
          return {
            review_id: e.review_id,
            kantor: k ? { id: k.id, nama: k.nama } : null,
            cuplikan: u?.teks ? potong(u.teks, 160) : null,
            alasan: e.alasan,
            aspek: u ? daftarAspek(u) : [],
            aspek_lama: e.aspek_lama,
            dianalisis_pada: u?.analisis?.dianalisis_pada ?? null,
          };
        }),
      };
    },
  },
  {
    kode: 'A-82',
    method: 'GET',
    path: '/admin/pekerjaan/:id/perubahan',
    peran: 'PAS',
    jalankan: ({ db, params, query }) => {
      const job = cariPekerjaan(db, params.id);
      const jenis = query.get('jenis');
      const kantor = query.get('kantor') ? Number(query.get('kantor')) : null;
      const daftar = db.perubahanReview
        .filter((p) => p.pekerjaan_id === job.id)
        .filter((p) => !jenis || p.jenis === jenis)
        .filter((p) => !kantor || p.kantor_id === kantor);
      const { isi, meta } = halaman(daftar, query, 50);
      return {
        data: isi.map((p) => {
          const u = db.ulasan.find((x) => x.id === p.review_id);
          const k = db.kantor.find((x) => x.id === p.kantor_id);
          return {
            id: p.id,
            jenis: p.jenis,
            kantor: { id: k.id, nama: k.nama },
            review: {
              id: p.review_id,
              cuplikan: u?.teks ? potong(u.teks, 160) : null,
              rating: u?.rating ?? null,
            },
            dibuat_pada: p.dibuat_pada,
          };
        }),
        meta,
      };
    },
  },
  {
    kode: 'A-83',
    method: 'GET',
    path: '/admin/pekerjaan/:id/log',
    peran: 'AS',
    jalankan: ({ db, params }) => {
      const job = cariPekerjaan(db, params.id);
      const baris =
        job.jenis === 'perbarui_data' || job.jenis === 'tambah_kantor'
          ? (job.sim?.linimasa ?? []).map((l) => `${l.pada} INFO  ${l.teks}`)
          : [];
      return { data: { baris: baris.slice(-200), diambil_pada: sekarangIso(db) } };
    },
  },
  {
    kode: 'A-85',
    method: 'GET',
    path: '/admin/analisis/antrean',
    peran: 'PAS',
    jalankan: ({ db }) => {
      const perlu = perluDianalisis(db);
      const hitung = (a) => perlu.filter((p) => p.alasan === a).length;
      const lama = db.ulasan.filter(
        (u) => u.analisis?.status === 'selesai' && u.analisis.versi === VERSI_LAMA,
      ).length;
      const terakhir = db.pekerjaan.find((p) => p.jenis === 'analisis' && p.status === 'selesai');
      return {
        data: {
          total: perlu.length,
          per_alasan: {
            belum_dianalisis: hitung('baru'),
            teks_berubah: hitung('teks_berubah'),
            gagal_sebelumnya: hitung('gagal_sebelumnya'),
          },
          per_sumber: {
            google_maps: perlu.filter((p) => p.u.sumber === 'google_maps').length,
            web: perlu.filter((p) => p.u.sumber === 'web').length,
          },
          perkiraan_batch: Math.ceil(perlu.length / 200),
          versi_aktif: terakhir ? VERSI_ANALISIS : null,
          versi_lama: lama ? [{ versi: VERSI_LAMA, jumlah: lama }] : [],
          analisis_terakhir: terakhir
            ? {
                pekerjaan_id: terakhir.id,
                selesai: terakhir.selesai,
                pemicu: terakhir.pemicu,
                status: terakhir.status,
              }
            : null,
        },
      };
    },
  },
  {
    kode: 'A-86',
    method: 'GET',
    path: '/admin/perkembangan-data',
    peran: 'PAS',
    jalankan: ({ db }) => {
      // Contoh: jumlah setelah run terakhir = total ulasan Google kantor pos tampil, lalu mundur per
      // run (ulasan contoh di MSW jauh lebih sedikit daripada angka ringkasan run)
      const tampilGoogle = db.kantor
        .filter((k) => !k.disembunyikan_pada)
        .reduce((s, k) => s + (k.jumlah_review_google ?? 0), 0);
      const runs = db.pekerjaan
        .filter((p) => p.jenis === 'perbarui_data' && p.status === 'selesai')
        .sort((a, b) => (a.mulai < b.mulai ? -1 : 1));
      let sisa = tampilGoogle;
      const mundur = [...runs].reverse().map((p) => {
        const titik = { p, tampil: sisa };
        sisa -= p.ringkasan.review_baru - p.ringkasan.review_hilang;
        return titik;
      });
      return {
        data: mundur.reverse().map(({ p, tampil }) => ({
          pekerjaan_id: p.id,
          selesai: p.selesai,
          ulasan_google_tampil: tampil,
          review_baru: p.ringkasan.review_baru,
          review_hilang: p.ringkasan.review_hilang,
          biaya_usd: p.biaya_usd,
        })),
      };
    },
  },
  {
    kode: 'A-87',
    method: 'POST',
    path: '/admin/statistik/hitung-ulang',
    peran: 'AS',
    jalankan: ({ db, admin }) => {
      const berjalan = pekerjaanBerjalan(db);
      if (berjalan) throw galatBerjalan(db, berjalan);
      catatLog(db, admin.id, 'hitung_ulang_statistik', null, null);
      return { data: { kantor_dihitung: kantorTampil(db).length, selesai_pada: sekarangIso(db) } };
    },
  },
];

// SEMENTARA: pencocok rute + penjalan handler tiruan, tanpa bergantung pada MSW.
// Dipakai adaptor MSW (handlers.js) di browser dan langsung oleh tes Vitest.
import { G, GalatMock, galat } from './bantu';

const PERAN = { P: 'pemantau', A: 'admin', S: 'superuser' };

// '/kantor-pos/:id' cocok dengan '/kantor-pos/12' → {id: '12'}
export const cocokkanPath = (pola, path) => {
  const a = pola.split('/').filter(Boolean);
  const b = path.split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i += 1) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
};

const bacaToken = (header) => {
  const cocok = /^Bearer (.+)$/.exec(header ?? '');
  return cocok ? cocok[1] : null;
};

// Token contoh: "contoh-user-<id>-v<versi>". Token yang tidak berlaku diabaikan di
// endpoint terbuka (diperlakukan sebagai tamu) dan ditolak SESI_BERAKHIR di endpoint login.
export const penggunaDariToken = (db, token) => {
  const cocok = /^contoh-user-(\d+)-v(\d+)$/.exec(token ?? '');
  if (!cocok) return null;
  const p = db.pengguna.find((x) => x.id === Number(cocok[1]));
  return p && p.versi_token === Number(cocok[2]) ? p : null;
};

// Token admin contoh: "contoh-admin-<id>-v<versi>"; akun nonaktif tidak berlaku lagi
export const adminDariToken = (db, token) => {
  const cocok = /^contoh-admin-(\d+)-v(\d+)$/.exec(token ?? '');
  if (!cocok || !db.admin) return null;
  const a = db.admin.find((x) => x.id === Number(cocok[1]));
  return a && a.aktif && a.versi_token === Number(cocok[2]) ? a : null;
};

// Peran rute admin ('PAS', 'AS', 'S'); null = tanpa token (A-01)
const periksaAdmin = (r, admin, token) => {
  if (r.peran === undefined || r.peran === null) return;
  if (!admin) throw token ? G.sesiBerakhir() : G.belumMasuk();
  if (admin.wajib_ganti_sandi && !r.bolehWajibGanti) {
    throw galat(403, 'WAJIB_GANTI_SANDI', 'Ganti kata sandi sementara Anda terlebih dahulu.');
  }
  if (![...r.peran].map((k) => PERAN[k]).includes(admin.peran)) {
    throw G.aksesDitolak('Halaman ini tidak tersedia untuk peran Anda.');
  }
};

const badanGalat = (g, idPermintaan) => ({
  galat: {
    kode: g.kode,
    pesan: g.message,
    ...(g.rincian ? { rincian: g.rincian } : {}),
    id_permintaan: idPermintaan,
  },
});

let nomor = 0;

// Menjalankan satu permintaan terhadap daftar rute.
// Hasil: {status, body, header, gambar?} atau null bila tidak ada rute yang cocok.
export const layani = (db, rute, { method, path, query = '', header = {}, body = null }) => {
  const daftar = rute.filter((r) => r.method === method);
  let params = null;
  const r = daftar.find((x) => {
    params = cocokkanPath(x.path, path);
    return params !== null;
  });
  if (!r) return null;

  nomor += 1;
  const idPermintaan = `contoh-${nomor}`;
  const token = bacaToken(header.authorization ?? header.Authorization);
  const pengguna = penggunaDariToken(db, token);
  const admin = adminDariToken(db, token);
  const wajibMasuk = () => {
    if (pengguna) return pengguna;
    throw token ? G.sesiBerakhir() : G.belumMasuk();
  };

  try {
    periksaAdmin(r, admin, token);
    const hasil = r.jalankan({
      db,
      params,
      query: new URLSearchParams(query),
      body,
      pengguna,
      wajibMasuk,
      admin,
      kunci: header['idempotency-key'] ?? null,
    });
    if (hasil.berkas) {
      return {
        status: 200,
        berkas: hasil.berkas,
        header: { 'Content-Disposition': `attachment; filename="${hasil.berkas.nama}"` },
      };
    }
    if (hasil.gambar) {
      return { status: 200, gambar: hasil.gambar, header: { 'Cache-Control': 'max-age=86400' } };
    }
    const status = hasil.status ?? 200;
    if (status === 204) return { status, body: null, header: {} };
    const isi = { data: hasil.data };
    if (hasil.meta) isi.meta = hasil.meta;
    return { status, body: isi, header: { 'X-Request-Id': idPermintaan } };
  } catch (g) {
    if (!(g instanceof GalatMock)) throw g;
    return {
      status: g.status,
      body: badanGalat(g, idPermintaan),
      header: { 'X-Request-Id': idPermintaan, ...g.header },
    };
  }
};

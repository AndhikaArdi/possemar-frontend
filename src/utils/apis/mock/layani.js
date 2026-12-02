import { G, GalatMock } from './bantu';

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

export const penggunaDariToken = (db, token) => {
  const cocok = /^contoh-user-(\d+)-v(\d+)$/.exec(token ?? '');
  if (!cocok) return null;
  const p = db.pengguna.find((x) => x.id === Number(cocok[1]));
  return p && p.versi_token === Number(cocok[2]) ? p : null;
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
  const wajibMasuk = () => {
    if (pengguna) return pengguna;
    throw token ? G.sesiBerakhir() : G.belumMasuk();
  };

  try {
    const hasil = r.jalankan({
      db,
      params,
      query: new URLSearchParams(query),
      body,
      pengguna,
      wajibMasuk,
    });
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

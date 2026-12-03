import { AxiosError } from 'axios';
import { buatDb } from '@apis/mock/db';
import { layani } from '@apis/mock/layani';
import { RUTE_ADMIN } from '@apis/mock/ruteAdmin';
import { RUTE_USER } from '@apis/mock/ruteUser';

const RUTE = [...RUTE_USER, ...RUTE_ADMIN];

const bacaBadan = (data) => {
  if (data === undefined || data === null || data === '') return null;
  if (typeof data === 'string') return JSON.parse(data);
  if (data instanceof FormData) {
    const isi = {};
    data.forEach((nilai, kunci) => {
      if (kunci === 'foto' || kunci === 'foto_hapus') (isi[kunci] ??= []).push(nilai);
      else isi[kunci] = nilai;
    });
    return isi;
  }
  return data;
};

const bacaQuery = (params = {}) => {
  const cari = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) cari.append(k, String(v));
  });
  return cari.toString();
};

export const adapterTiruan = () => {
  let db = null;
  const adapter = async (config) => {
    db ??= buatDb();
    const [path, queryUrl = ''] = config.url.split('?');
    const hasil = layani(db, RUTE, {
      method: config.method.toUpperCase(),
      path,
      query: [queryUrl, bacaQuery(config.params)].filter(Boolean).join('&'),
      header: {
        authorization: config.headers.get('Authorization') ?? null,
        'idempotency-key': config.headers.get('Idempotency-Key') ?? null,
      },
      body: bacaBadan(config.data),
    });
    if (!hasil) throw new Error(`Rute tiruan tidak ada: ${config.method} ${path}`);
    const respons = {
      data: hasil.body ?? hasil.berkas?.isi ?? hasil.gambar ?? '',
      status: hasil.status,
      statusText: '',
      headers: hasil.header ?? {},
      config,
      request: {},
    };
    if (hasil.status >= 400) {
      throw new AxiosError(
        `Request failed with status code ${hasil.status}`,
        AxiosError.ERR_BAD_REQUEST,
        config,
        {},
        respons,
      );
    }
    return respons;
  };
  // Untuk tes yang perlu melihat atau mengubah data tiruan
  adapter.db = () => (db ??= buatDb());
  return adapter;
};

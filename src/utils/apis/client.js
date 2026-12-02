import axios from 'axios';
import { keGalatApi } from './galat';
import { bacaToken, hapusToken, umumkanSesiBerakhir } from './token';

export const BATAS_WAKTU_MS = 75_000;

export const bentukBaseUrl = (alamat) => `${(alamat ?? '').trim().replace(/\/+$/, '')}/api/v1`;

export const sisiDariUrl = (url = '') => {
  const path = url.split('?')[0];
  return path === '/admin' || path.startsWith('/admin/') ? 'admin' : 'user';
};

export const buatKlien = ({
  baseURL = bentukBaseUrl(import.meta.env.VITE_API_URL),
  adapter,
} = {}) => {
  const klien = axios.create({
    baseURL,
    timeout: BATAS_WAKTU_MS,
    headers: { Accept: 'application/json' },
    transitional: { clarifyTimeoutError: true },
    ...(adapter ? { adapter } : {}),
  });

  klien.interceptors.request.use((config) => {
    const sisi = sisiDariUrl(config.url);
    config.sisi = sisi;
    const token = bacaToken(sisi);

    if (token) config.headers.set('Authorization', `Bearer ${token}`);
    else config.headers.delete('Authorization');
    return config;
  });

  klien.interceptors.response.use(
    (respons) => respons,
    (galat) => {
      const galatApi = keGalatApi(galat);
      if (galatApi?.kode === 'SESI_BERAKHIR') {
        const sisi = galat.config?.sisi ?? sisiDariUrl(galat.config?.url);
        hapusToken(sisi);
        umumkanSesiBerakhir(sisi);
      }
      return Promise.reject(galatApi);
    },
  );

  return klien;
};

const klien = buatKlien();

export default klien;

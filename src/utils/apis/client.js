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
    async (galat) => {
      // Unduhan (responseType blob, A-29): badan galat tetap JSON tetapi terbaca sebagai Blob
      const data = galat?.response?.data;
      if (typeof Blob !== 'undefined' && data instanceof Blob) {
        try {
          galat.response.data = JSON.parse(await data.text());
        } catch {
          // bukan JSON: dibiarkan, menjadi RESPON_TIDAK_DIKENAL
        }
      }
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

// Badan respons apa adanya: {data, meta?}. 204 tanpa badan menjadi null.
export const isi = (respons) => (respons.status === 204 ? null : respons.data);

// Satu segmen path yang aman: id atau kode (mis. aspek) di-encode
export const ruas = (nilai) => encodeURIComponent(String(nilai));

// Isian objek → FormData (foto). Larik ditulis berulang dengan nama sama (`foto`, `foto_hapus`);
// undefined/null dilewati. Content-Type multipart beserta boundary diisi Axios sendiri.
export const keFormData = (isian) => {
  const form = new FormData();
  Object.entries(isian).forEach(([nama, nilai]) => {
    if (nilai === undefined || nilai === null) return;
    (Array.isArray(nilai) ? nilai : [nilai]).forEach((x) => form.append(nama, x));
  });
  return form;
};

export const headerIdempoten = (kunci) => {
  if (!kunci) throw new Error('Idempotency-Key wajib untuk endpoint ini');
  return { headers: { 'Idempotency-Key': kunci } };
};

const klien = buatKlien();

export default klien;

// SEMENTARA (Fase 4–7): adaptor MSW 3 untuk rute tiruan. Hanya dimuat saat `npm run dev`
// (lewat browser.js); tidak ikut hasil build.
import { http, HttpResponse } from 'msw/http';
import { bentukBaseUrl } from '@apis/client';
import { layani } from './layani';
import { RUTE_ADMIN } from './ruteAdmin';
import { RUTE_USER } from './ruteUser';

const tunggu = (ms) =>
  new Promise((selesai) => {
    setTimeout(selesai, ms);
  });

const BASE = bentukBaseUrl(import.meta.env.VITE_API_URL);

// Isi permintaan: JSON biasa, atau multipart (foto) menjadi objek {kunci: nilai, foto: [File]}
const bacaBadan = async (request) => {
  const jenis = request.headers.get('content-type') ?? '';
  if (jenis.includes('multipart/form-data')) {
    const form = await request.formData();
    const isi = {};
    form.forEach((nilai, kunci) => {
      if (kunci === 'foto' || kunci === 'foto_hapus') (isi[kunci] ??= []).push(nilai);
      else isi[kunci] = nilai;
    });
    return isi;
  }
  const teks = await request.text();
  return teks ? JSON.parse(teks) : null;
};

// Mode dari browser.js: `lambat` = semua jawaban 6 detik; `bangun` = permintaan pertama
// 20 detik (meniru Render gratis yang baru bangun). Selain itu jeda kecil 150–400 ms.
const buatJeda = (mode) => {
  let pertama = true;
  return () => {
    if (mode.has('lambat')) return 6000;
    if (mode.has('bangun') && pertama) {
      pertama = false;
      return 20000;
    }
    return 150 + Math.floor(Math.random() * 250);
  };
};

const keRespons = (hasil) => {
  if (hasil.gambar) {
    return new HttpResponse(hasil.gambar, {
      status: 200,
      headers: { 'Content-Type': 'image/svg+xml', ...hasil.header },
    });
  }
  if (hasil.berkas) {
    return new HttpResponse(hasil.berkas.isi, {
      status: 200,
      headers: { 'Content-Type': hasil.berkas.jenis, ...hasil.header },
    });
  }
  if (hasil.status === 204) return new HttpResponse(null, { status: 204 });
  return HttpResponse.json(hasil.body, { status: hasil.status, headers: hasil.header });
};

export const buatHandlers = (db, mode = new Set()) => {
  const jeda = buatJeda(mode);
  const prefix = new URL(BASE, window.location.origin).pathname.replace(/\/+$/, '');
  return [...RUTE_USER, ...RUTE_ADMIN].map((rute) =>
    http[rute.method.toLowerCase()](`${BASE}${rute.path}`, async ({ request }) => {
      await tunggu(jeda());
      const url = new URL(request.url);
      let body;
      try {
        body = await bacaBadan(request);
      } catch {
        return HttpResponse.json(
          {
            galat: { kode: 'PERMINTAAN_TIDAK_VALID', pesan: 'Isi permintaan bukan JSON yang sah.' },
          },
          { status: 400 },
        );
      }
      try {
        const hasil = layani(db, [rute], {
          method: rute.method,
          path: url.pathname.slice(prefix.length),
          query: url.search,
          header: {
            authorization: request.headers.get('authorization'),
            'idempotency-key': request.headers.get('idempotency-key'),
          },
          body,
        });
        return keRespons(hasil);
      } catch (galat) {
        console.error(`[MSW] ${rute.kode} gagal`, galat);
        return HttpResponse.json(
          { galat: { kode: 'GALAT_SERVER', pesan: 'Terjadi kesalahan pada server tiruan.' } },
          { status: 500 },
        );
      }
    }),
  );
};

// SEMENTARA (Fase 4–7): menyalakan MSW di browser saat `npm run dev`.
// Plugin msw/vite menyajikan mockServiceWorker.js hanya di server dev (tidak ikut build).
//
// Mode lewat alamat, sebelum tanda #, dan diingat selama tab terbuka:
//   http://localhost:5173/possemar-frontend/?msw=lambat#/        semua jawaban 6 detik
//   ?msw=bangun        permintaan pertama 20 detik (Render gratis baru bangun)
//   ?msw=kuota-penuh   unggah foto ditolak 503 KUOTA_FOTO_PENUH
//   ?msw=mati          MSW tidak dinyalakan (memakai VITE_API_URL sungguhan)
//   ?msw=normal        kembali ke bawaan
// Beberapa mode bisa digabung dengan koma, mis. ?msw=lambat,kuota-penuh
import { network } from 'virtual:msw';
import { AKUN_CONTOH, buatDb } from './db';
import { AKUN_ADMIN_CONTOH } from './dbAdmin';
import { buatHandlers } from './handlers';

const KUNCI_MODE = 'possemar.msw';

const bacaMode = () => {
  let teks = '';
  try {
    const dariUrl = new URLSearchParams(window.location.search).get('msw');
    if (dariUrl !== null) {
      const bersih = dariUrl === 'normal' ? '' : dariUrl;
      window.sessionStorage.setItem(KUNCI_MODE, bersih);
    }
    teks = window.sessionStorage.getItem(KUNCI_MODE) ?? '';
  } catch {
    // sessionStorage diblokir: pakai mode bawaan
  }
  return new Set(
    teks
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean),
  );
};

export const mulaiMock = async () => {
  const mode = bacaMode();
  if (mode.has('mati')) {
    console.info('[MSW] mati: permintaan menuju backend sungguhan.');
    return;
  }
  const db = buatDb();
  db.kuotaFotoPenuh = mode.has('kuota-penuh');
  network.configure({ handlers: buatHandlers(db, mode), onUnhandledFrame: 'bypass' });
  await network.enable();
  console.info(
    `[MSW] data tiruan aktif${mode.size ? ` (mode: ${[...mode].join(', ')})` : ''}. ` +
      `Akun contoh: ${AKUN_CONTOH.email} / ${AKUN_CONTOH.kataSandi}`,
  );
  console.info(
    `[MSW] akun admin contoh:\n${AKUN_ADMIN_CONTOH.map((a) => `  ${a.peran}: ${a.email} / ${a.kataSandi}`).join('\n')}`,
  );
};

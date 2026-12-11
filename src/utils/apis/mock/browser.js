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
  db.terlaluSering = mode.has('terlalu-sering');
  db.macet = mode.has('macet');
  db.batchGagal = mode.has('batch-gagal');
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

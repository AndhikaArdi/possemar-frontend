import { data, redirect } from 'react-router';
import { tujuanKembali } from '@helpers/tautan';
import { pastikanSesiUser } from '@stores/sesiUser';

export const RUTE_MASUK_USER = '/masuk';
export const RUTE_MASUK_ADMIN = '/dashboard-admin/masuk';
export const RUTE_GANTI_SANDI_ADMIN = '/dashboard-admin/saya';

const asal = (request) => {
  const url = new URL(request.url);
  return `${url.pathname}${url.search}`;
};

const keMasuk = (ruteMasuk, request) =>
  redirect(`${ruteMasuk}?kembali=${encodeURIComponent(asal(request))}`);

const galatServer = () => data('Server tidak terjangkau.', { status: 503 });

const KEMBALI_USER = { tolak: [RUTE_MASUK_USER, '/daftar', '/dashboard-admin'], cadangan: '/' };
const KEMBALI_ADMIN = {
  awalan: '/dashboard-admin',
  tolak: [RUTE_MASUK_ADMIN],
  cadangan: '/dashboard-admin',
};

export const tujuanSetelahMasukUser = (cari) => tujuanKembali(cari.get('kembali'), KEMBALI_USER);

export const tujuanSetelahMasukAdmin = (cari) => tujuanKembali(cari.get('kembali'), KEMBALI_ADMIN);

const cariDari = (request) => new URL(request.url).searchParams;

// ---- Sisi user ----

export const butuhLoginUser = async ({ request }) => {
  const { status } = await pastikanSesiUser();
  if (status === 'login') return null;
  if (status === 'galat') throw galatServer();
  throw keMasuk(RUTE_MASUK_USER, request);
};

export const hanyaTamuUser = async ({ request }) => {
  const { status } = await pastikanSesiUser();
  if (status === 'login') throw redirect(tujuanSetelahMasukUser(cariDari(request)));
  return null;
};

// ---- Sisi admin ----

const sesiAdmin = async () => {
  const { pastikanSesiAdmin } = await import('@stores/sesiAdmin');
  return pastikanSesiAdmin();
};

export const butuhPeran =
  (...peran) =>
  async ({ request }) => {
    const { status, admin } = await sesiAdmin();
    if (status === 'tamu') throw keMasuk(RUTE_MASUK_ADMIN, request);
    if (status === 'galat') throw galatServer();
    if (status === 'wajibGanti') {
      if (new URL(request.url).pathname === RUTE_GANTI_SANDI_ADMIN) return null;
      throw redirect(RUTE_GANTI_SANDI_ADMIN);
    }
    if (peran.length > 0 && !peran.includes(admin.peran)) {
      throw data('Halaman ini tidak tersedia untuk peran Anda.', { status: 403 });
    }
    return null;
  };

export const butuhAdmin = butuhPeran();

export const hanyaTamuAdmin = async ({ request }) => {
  const { status } = await sesiAdmin();
  if (status === 'login') throw redirect(tujuanSetelahMasukAdmin(cariDari(request)));
  if (status === 'wajibGanti') throw redirect(RUTE_GANTI_SANDI_ADMIN);
  return null;
};

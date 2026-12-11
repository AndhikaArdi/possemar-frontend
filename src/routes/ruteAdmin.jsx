import GalatRute from '@components/GalatRute';
import MemuatRute from '@components/MemuatRute';
import { MENU_ADMIN } from '@data/menuAdmin';
import { butuhAdmin, butuhPeran, hanyaTamuAdmin } from './penjaga';

const muat = (impor) => async () => ({ Component: (await impor()).default });

const PERAN_MENU = Object.fromEntries(
  MENU_ADMIN.flatMap((g) => g.item).map((m) => [m.kunci, m.peran]),
);
const jagaMenu = (kunci) => butuhPeran(...PERAN_MENU[kunci]);

const ruteAdmin = {
  path: '/dashboard-admin',
  ErrorBoundary: GalatRute,
  HydrateFallback: MemuatRute,
  children: [
    {
      path: 'masuk',
      loader: hanyaTamuAdmin,
      lazy: muat(() => import('@admin/masuk/MasukAdmin')),
    },
    // Halaman cetak PDF (tab baru dari dialog Ekspor): tanpa sidebar, semua peran
    {
      path: 'cetak',
      loader: butuhAdmin,
      lazy: muat(() => import('@admin/cetak/CetakLaporan')),
    },
    {
      loader: butuhAdmin,
      lazy: muat(() => import('@admin/LayoutAdmin')),
      children: [
        {
          lazy: async () => ({ ErrorBoundary: (await import('@admin/GalatAdmin')).default }),
          children: [
            {
              index: true,
              loader: butuhAdmin,
              lazy: muat(() => import('@admin/ringkasan/Ringkasan')),
            },
            {
              path: 'wilayah',
              loader: butuhAdmin,
              lazy: muat(() => import('@admin/wilayah/PetaWilayahAdmin')),
            },
            {
              path: 'aspek/:aspek',
              loader: butuhAdmin,
              lazy: muat(() => import('@admin/aspek/AnalisisAspek')),
            },
            {
              path: 'kantor-pos',
              loader: butuhAdmin,
              lazy: muat(() => import('@admin/kantor/DaftarKantorAdmin')),
            },
            {
              path: 'kantor-pos/:id',
              loader: butuhAdmin,
              lazy: muat(() => import('@admin/kantor/DetailKantorAdmin')),
            },
            {
              path: 'ulasan',
              loader: butuhAdmin,
              lazy: muat(() => import('@admin/ulasan/JelajahUlasan')),
            },
            {
              path: 'pembaruan',
              loader: butuhAdmin,
              lazy: muat(() => import('@admin/pembaruan/Pembaruan')),
            },
            {
              path: 'data-kantor-pos',
              loader: jagaMenu('data-kantor-pos'),
              lazy: muat(() => import('@admin/data-kantor/KantorTarget')),
            },
            {
              path: 'moderasi',
              loader: jagaMenu('moderasi'),
              lazy: muat(() => import('@admin/moderasi/Moderasi')),
            },
            {
              path: 'akun',
              loader: jagaMenu('akun'),
              lazy: muat(() => import('@admin/akun/AkunAdmin')),
            },
            {
              path: 'log',
              loader: jagaMenu('log'),
              lazy: muat(() => import('@admin/log/LogAktivitas')),
            },
            {
              path: 'saya',
              loader: butuhAdmin,
              lazy: muat(() => import('@admin/profil/ProfilAdmin')),
            },
            {
              path: '*',
              loader: butuhAdmin,
              lazy: muat(() => import('@admin/TidakDitemukanAdmin')),
            },
          ],
        },
      ],
    },
  ],
};

export default ruteAdmin;

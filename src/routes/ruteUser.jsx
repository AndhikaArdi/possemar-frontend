import GalatRute from '@components/GalatRute';
import MemuatRute from '@components/MemuatRute';
import { MENU_PROFIL } from '@data/menuProfil';
import LayoutProfil from '@layouts/LayoutProfil';
import LayoutUser from '@layouts/LayoutUser';
import MasukSementara from '@user/akun/MasukSementara';
import Beranda from '@user/beranda/Beranda';
import DetailLokasi from '@user/detail-lokasi/DetailLokasi';
import Pencarian from '@user/pencarian/Pencarian';
import ProfilSementara from '@user/profil/ProfilSementara';
import RankingAspek from '@user/ranking-aspek/RankingAspek';
import TidakDitemukan from '@user/TidakDitemukan';
import { butuhLoginUser, hanyaTamuUser } from './penjaga';

const ruteUser = [
  {
    path: '/',
    Component: LayoutUser,
    ErrorBoundary: GalatRute,
    HydrateFallback: MemuatRute,
    children: [
      { index: true, Component: Beranda },
      { path: 'cari', Component: Pencarian, handle: { footerRapat: true } },
      { path: 'kantor-pos/:id', Component: DetailLokasi },
      { path: 'terbaik/:aspek', Component: RankingAspek },
      { path: '*', Component: TidakDitemukan },
    ],
  },
  {
    path: '/profil',
    Component: LayoutProfil,
    loader: butuhLoginUser,
    ErrorBoundary: GalatRute,
    HydrateFallback: MemuatRute,

    children: MENU_PROFIL.map((m) =>
      m.ke === '/profil'
        ? { index: true, Component: ProfilSementara }
        : { path: m.ke.replace('/profil/', ''), Component: ProfilSementara },
    ),
  },
  ...['/masuk', '/daftar'].map((path) => ({
    path,
    Component: MasukSementara,
    loader: hanyaTamuUser,
    ErrorBoundary: GalatRute,
    HydrateFallback: MemuatRute,
  })),
];

export default ruteUser;

import GalatRute from '@components/GalatRute';
import MemuatRute from '@components/MemuatRute';
import { MENU_PROFIL } from '@data/menuProfil';
import LayoutProfil from '@layouts/LayoutProfil';
import LayoutUser from '@layouts/LayoutUser';
import Beranda from '@user/beranda/Beranda';
import DetailLokasi from '@user/detail-lokasi/DetailLokasi';
import Masuk from '@user/masuk/Masuk';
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
  {
    // Satu halaman untuk dua alamat, jadi berpindah tab tidak memasang ulang halaman
    Component: Masuk,
    loader: hanyaTamuUser,
    ErrorBoundary: GalatRute,
    HydrateFallback: MemuatRute,
    children: [{ path: '/masuk' }, { path: '/daftar' }],
  },
];

export default ruteUser;

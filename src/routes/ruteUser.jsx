import GalatRute from '@components/GalatRute';
import MemuatRute from '@components/MemuatRute';
import { MENU_PROFIL } from '@data/menuProfil';
import LayoutProfil from '@layouts/LayoutProfil';
import LayoutUser from '@layouts/LayoutUser';
import Beranda from '@user/beranda/Beranda';
import DetailLokasi from '@user/detail-lokasi/DetailLokasi';
import HubungiKami from '@user/hubungi-kami/HubungiKami';
import LaporanSaran from '@user/laporan-saran/LaporanSaran';
import LetsReview from '@user/lets-review/LetsReview';
import Masuk from '@user/masuk/Masuk';
import Pencarian from '@user/pencarian/Pencarian';
import AkunKeamanan from '@user/profil/AkunKeamanan';
import Favorit from '@user/profil/Favorit';
import LokasiTersimpan from '@user/profil/LokasiTersimpan';
import Notifikasi from '@user/profil/Notifikasi';
import PesanDiterima from '@user/profil/PesanDiterima';
import ProfilSaya from '@user/profil/ProfilSaya';
import UlasanSaya from '@user/profil/UlasanSaya';
import RankingAspek from '@user/ranking-aspek/RankingAspek';
import TidakDitemukan from '@user/TidakDitemukan';
import { butuhLoginUser, hanyaTamuUser } from './penjaga';

// Menu Profil yang sudah dibangun; menu lain masih halaman sementara
const halamanProfil = {
  profil: ProfilSaya,
  ulasan: UlasanSaya,
  favorit: Favorit,
  lokasi: LokasiTersimpan,
  notifikasi: Notifikasi,
  pesan: PesanDiterima,
  akun: AkunKeamanan,
};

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
      { path: 'lets-review', Component: LetsReview },
      { path: 'laporan-saran', Component: LaporanSaran },
      { path: 'hubungi-kami', Component: HubungiKami },
      { path: '*', Component: TidakDitemukan },
    ],
  },
  {
    path: '/profil',
    Component: LayoutProfil,
    loader: butuhLoginUser,
    ErrorBoundary: GalatRute,
    HydrateFallback: MemuatRute,

    children: [
      ...MENU_PROFIL.map((m) => {
        const Component = halamanProfil[m.kunci];
        return m.ke === '/profil'
          ? { index: true, Component }
          : { path: m.ke.replace('/profil/', ''), Component };
      }),
      { path: 'pesan/:balasanId', Component: PesanDiterima },
    ],
  },
  {
    // Satu halaman untuk dua alamat, jadi berpindah tab tidak memasang ulang halaman
    Component: Masuk,
    loader: hanyaTamuUser,
    ErrorBoundary: GalatRute,
    HydrateFallback: MemuatRute,
    children: [
      { path: '/masuk', element: null },
      { path: '/daftar', element: null },
    ],
  },
];

export default ruteUser;

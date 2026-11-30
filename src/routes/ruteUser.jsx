import GalatRute from '@components/GalatRute';
import MemuatRute from '@components/MemuatRute';
import LayoutUser from '@layouts/LayoutUser';
import Beranda from '@user/beranda/Beranda';
import TidakDitemukan from '@user/TidakDitemukan';

const ruteUser = [
  {
    path: '/',
    Component: LayoutUser,
    ErrorBoundary: GalatRute,
    HydrateFallback: MemuatRute,
    children: [
      { index: true, Component: Beranda },
      { path: '*', Component: TidakDitemukan },
    ],
  },
];

export default ruteUser;

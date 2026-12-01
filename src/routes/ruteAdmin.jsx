import GalatRute from '@components/GalatRute';
import MemuatRute from '@components/MemuatRute';
import { butuhAdmin } from './penjaga';

const muat = (impor) => async () => ({ Component: (await impor()).default });

const ruteAdmin = {
  path: '/dashboard-admin',
  ErrorBoundary: GalatRute,
  HydrateFallback: MemuatRute,
  children: [
    {
      loader: butuhAdmin,
      lazy: muat(() => import('@admin/LayoutAdmin')),
      children: [
        { index: true, lazy: muat(() => import('@admin/ringkasan/Ringkasan')) },
        { path: '*', lazy: muat(() => import('@admin/TidakDitemukanAdmin')) },
      ],
    },
  ],
};

export default ruteAdmin;

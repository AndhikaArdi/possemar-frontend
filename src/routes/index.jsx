import { createHashRouter } from 'react-router';
import ruteAdmin from './ruteAdmin';
import ruteUser from './ruteUser';

const ruteSementara = import.meta.env.DEV
  ? [
      {
        path: '/contoh-token',
        lazy: async () => ({ Component: (await import('@pages/contoh/ContohToken')).default }),
      },
      {
        path: '/contoh-komponen',
        lazy: async () => ({ Component: (await import('@pages/contoh/ContohKomponen')).default }),
      },
      {
        path: '/contoh-identitas',
        lazy: async () => ({ Component: (await import('@pages/contoh/ContohIdentitas')).default }),
      },
      {
        path: '/contoh-peta',
        lazy: async () => ({ Component: (await import('@pages/contoh/ContohPeta')).default }),
      },
      {
        path: '/contoh-tata-letak',
        lazy: async () => ({ Component: (await import('@pages/contoh/ContohTataLetak')).default }),
      },
      {
        path: '/contoh-data',
        lazy: async () => ({ Component: (await import('@pages/contoh/ContohData')).default }),
      },
      {
        path: '/contoh-angka-admin',
        lazy: async () => ({
          Component: (await import('@pages/contoh/ContohAngkaAdmin')).default,
        }),
      },
    ]
  : [];

const router = createHashRouter([...ruteUser, ruteAdmin, ...ruteSementara]);

export default router;

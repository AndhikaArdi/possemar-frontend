import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach } from 'vitest';
import { cleanup, configure } from '@testing-library/react';
import klien from '@apis/client';
import queryClient from '@apis/queryClient';
import { SESI_ADMIN_AWAL, useSesiAdminStore } from '@stores/sesiAdmin';
import { SESI_USER_AWAL, useSesiUserStore } from '@stores/sesiUser';
import { adapterTiruan } from './adapterTiruan';

configure({ asyncUtilTimeout: 5000 });

// jsdom tidak punya window.scrollTo (dipakai saat pindah halaman)
window.scrollTo = () => {};

beforeEach(() => {
  klien.defaults.adapter = adapterTiruan();
});

afterEach(() => {
  cleanup();
  queryClient.clear();
  window.localStorage.clear();
  window.sessionStorage.clear();
  useSesiUserStore.setState(SESI_USER_AWAL, true);
  useSesiAdminStore.setState(SESI_ADMIN_AWAL, true);
});

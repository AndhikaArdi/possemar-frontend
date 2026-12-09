import { screen } from '@testing-library/react';
import { data } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GalatRute from '@components/GalatRute';
import MemuatRute from '@components/MemuatRute';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, tampilkanRute } from './bantuUji';

const tampilkan = (alamat, rute = [...ruteUser, ruteAdmin]) => tampilkanRute(rute, alamat);

const Rusak = () => {
  throw new Error('galat uji');
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('router sisi user', () => {
  it('Beranda tampil di /', async () => {
    tampilkan('/');
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Cari kantor pos terbaik menurut ulasan nyata',
      }),
    ).toBeInTheDocument();
  });

  it('rute tak dikenal menampilkan 404 user', async () => {
    tampilkan('/apa-saja');
    expect(
      await screen.findByRole('heading', { name: 'Halaman tidak ditemukan' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kembali ke Beranda' })).toHaveAttribute('href', '/');
  });

  it.each(['/tentang', '/cara-skor', '/privasi'])(
    'halaman yang sengaja tidak dibuat (%s) menampilkan 404 user',
    async (alamat) => {
      tampilkan(alamat);
      expect(await screen.findByText('404')).toBeInTheDocument();
    },
  );
});

const LAZY = { timeout: 10_000 };

describe('router admin (lazy)', () => {
  it('Ringkasan tampil di /dashboard-admin', { timeout: 15_000 }, async () => {
    await masukAdminUji('superuser');
    tampilkan('/dashboard-admin');
    expect(await screen.findByRole('heading', { name: 'Ringkasan' }, LAZY)).toBeInTheDocument();
  });

  it(
    'rute admin tak dikenal menampilkan 404 admin, bukan 404 user',
    { timeout: 15_000 },
    async () => {
      await masukAdminUji('superuser');
      tampilkan('/dashboard-admin/apa-saja');
      expect(
        await screen.findByRole('link', { name: 'Kembali ke Ringkasan' }, LAZY),
      ).toHaveAttribute('href', '/dashboard-admin');
      expect(screen.queryByRole('link', { name: 'Kembali ke Beranda' })).not.toBeInTheDocument();
    },
  );
});

describe('errorElement (GalatRute)', () => {
  it('galat saat merender menampilkan "Terjadi kesalahan" + Muat ulang', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    tampilkan('/', [{ path: '/', Component: Rusak, ErrorBoundary: GalatRute }]);
    expect(await screen.findByRole('heading', { name: 'Terjadi kesalahan' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Muat ulang' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kembali ke Beranda' })).toBeInTheDocument();
  });

  it('404 yang dilempar loader menampilkan "Halaman tidak ditemukan"', async () => {
    const loader = () => {
      throw data(null, { status: 404 });
    };
    tampilkan('/', [
      {
        path: '/',
        loader,
        Component: Rusak,
        ErrorBoundary: GalatRute,
        HydrateFallback: MemuatRute,
      },
    ]);
    expect(
      await screen.findByRole('heading', { name: 'Halaman tidak ditemukan' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Muat ulang' })).not.toBeInTheDocument();
  });

  it('galat di area admin menawarkan kembali ke Ringkasan', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    tampilkan('/dashboard-admin/x', [
      { path: '/dashboard-admin/x', Component: Rusak, ErrorBoundary: GalatRute },
    ]);
    expect(await screen.findByRole('link', { name: 'Kembali ke Ringkasan' })).toBeInTheDocument();
  });
});

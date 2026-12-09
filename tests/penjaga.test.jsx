import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import * as apiAnalitik from '@apis/admin/analitik';
import queryClient from '@apis/queryClient';
import { tujuanKembali } from '@helpers/tautan';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { SESI_ADMIN_AWAL, useSesiAdminStore } from '@stores/sesiAdmin';
import { keluarUser, pastikanSesiUser, useSesiUserStore } from '@stores/sesiUser';
import { masukAdminUji, masukUserUji, tampilkanRute } from './bantuUji';

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const LAMA = { timeout: 15_000 };

const buka = (alamat) => tampilkanRute(RUTE, alamat);

const alamat = (router) => `${router.state.location.pathname}${router.state.location.search}`;

describe('penjaga sisi user', () => {
  it('tamu ke /profil diarahkan ke Masuk dengan ?kembali= berisi alamat asal', async () => {
    const router = buka('/profil/ulasan?urut=lama');
    expect(await screen.findByRole('heading', { name: 'Masuk ke PosSemar' })).toBeInTheDocument();
    expect(alamat(router)).toBe('/masuk?kembali=%2Fprofil%2Fulasan%3Furut%3Dlama');
  });

  it('user yang sudah masuk membuka /profil', async () => {
    await masukUserUji();
    buka('/profil');
    expect(await screen.findByRole('heading', { name: 'Profil' })).toBeInTheDocument();
    expect(screen.getByText('Budi Santoso')).toBeInTheDocument();
  });

  it('token yang tidak berlaku lagi dihapus dan pengunjung menjadi tamu', async () => {
    window.localStorage.setItem('possemar.token.user', 'contoh-user-7-v99');
    const router = buka('/profil');
    expect(await screen.findByRole('heading', { name: 'Masuk ke PosSemar' })).toBeInTheDocument();
    expect(alamat(router)).toBe('/masuk?kembali=%2Fprofil');
    expect(window.localStorage.getItem('possemar.token.user')).toBeNull();
    expect(useSesiUserStore.getState().status).toBe('tamu');
  });

  it('setelah halaman dimuat ulang, sesi dibaca lagi dari token (GET /saya)', async () => {
    await masukUserUji();
    useSesiUserStore.setState({ status: 'awal', pengguna: null });
    const { status, pengguna } = await pastikanSesiUser();
    expect(status).toBe('login');
    expect(pengguna.nama_tampilan).toBe('Budi Santoso');
  });

  it.each([
    ['/profil/favorit', '/profil/favorit'],
    ['https://situs-lain.example/curi', '/'],
    ['//situs-lain.example', '/'],
    ['/dashboard-admin', '/'],
  ])('user yang sudah masuk membuka /masuk?kembali=%s → %s', async (kembali, tujuan) => {
    await masukUserUji();
    const router = buka(`/masuk?kembali=${encodeURIComponent(kembali)}`);
    await screen.findByRole(
      'navigation',
      tujuan === '/' ? { name: 'Navigasi utama' } : { name: 'Menu profil' },
    );
    expect(alamat(router)).toBe(tujuan);
  });

  it('keluar menghapus token, sesi, dan data milik user di cache', async () => {
    await masukUserUji();
    queryClient.setQueryData(['saya', 'ulasan', {}], { pages: [] });
    keluarUser();
    expect(window.localStorage.getItem('possemar.token.user')).toBeNull();
    expect(useSesiUserStore.getState()).toEqual({ status: 'tamu', pengguna: null });
    expect(queryClient.getQueryData(['saya', 'ulasan', {}])).toBeUndefined();
  });
});

describe('penjaga sisi admin', () => {
  it('tamu ke halaman admin diarahkan ke Masuk admin dengan ?kembali=', LAMA, async () => {
    const router = buka('/dashboard-admin/moderasi');
    expect(
      await screen.findByRole('heading', { name: 'Masuk Dashboard Admin' }, LAZY),
    ).toBeInTheDocument();
    expect(alamat(router)).toBe('/dashboard-admin/masuk?kembali=%2Fdashboard-admin%2Fmoderasi');
  });

  it(
    'Pemantau ke Moderasi: "tidak tersedia untuk peran Anda", sidebar tetap ada',
    LAMA,
    async () => {
      await masukAdminUji('pemantau');
      buka('/dashboard-admin/moderasi');
      const pesan = await screen.findByRole('alert', {}, LAZY);
      expect(pesan).toHaveTextContent('Halaman ini tidak tersedia untuk peran Anda.');
      expect(screen.getByRole('heading', { name: 'Halaman tidak tersedia' })).toBeInTheDocument();
      expect(screen.getByRole('navigation', { name: 'Navigasi admin' })).toBeInTheDocument();
    },
  );

  it('pindah halaman di dalam aplikasi juga dijaga', LAMA, async () => {
    await masukAdminUji('admin');
    const router = buka('/dashboard-admin');
    await screen.findByRole('heading', { name: 'Ringkasan' }, LAZY);
    await act(() => router.navigate('/dashboard-admin/akun'));
    expect(await screen.findByRole('alert', {}, LAZY)).toHaveTextContent(
      'tidak tersedia untuk peran Anda',
    );
    await act(() => router.navigate('/dashboard-admin/data-kantor-pos'));
    expect(
      await screen.findByRole('heading', { name: 'Kantor Pos & Target' }, LAZY),
    ).toBeInTheDocument();
  });

  it('Superuser membuka Akun Admin dan Log Aktivitas', LAMA, async () => {
    await masukAdminUji('superuser');
    const router = buka('/dashboard-admin/akun');
    expect(await screen.findByRole('heading', { name: 'Akun Admin' }, LAZY)).toBeInTheDocument();
    await act(() => router.navigate('/dashboard-admin/log'));
    expect(await screen.findByRole('heading', { name: 'Log Aktivitas' }, LAZY)).toBeInTheDocument();
  });

  it(
    'kata sandi sementara: semua halaman diarahkan ke Profil saya, menu kosong',
    LAMA,
    async () => {
      await masukAdminUji('admin', 'baru@example.com');
      const router = buka('/dashboard-admin/wilayah');
      expect(
        await screen.findByText('Ganti kata sandi sementara Anda terlebih dahulu.', {}, LAZY),
      ).toBeInTheDocument();
      expect(alamat(router)).toBe('/dashboard-admin/saya');
      const nav = screen.getByRole('navigation', { name: 'Navigasi admin' });
      expect(within(nav).queryAllByRole('link')).toHaveLength(0);
    },
  );

  it('kata sandi sementara setelah dimuat ulang: dikenali dari galat server', LAMA, async () => {
    await masukAdminUji('admin', 'baru@example.com');
    useSesiAdminStore.setState(SESI_ADMIN_AWAL, true);
    const router = buka('/dashboard-admin');
    await screen.findByText('Ganti kata sandi sementara Anda terlebih dahulu.', {}, LAZY);
    expect(alamat(router)).toBe('/dashboard-admin/saya');
    expect(useSesiAdminStore.getState().status).toBe('wajibGanti');
  });

  it('Keluar dari halaman kata sandi sementara kembali ke Masuk admin', LAMA, async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin', 'baru@example.com');
    buka('/dashboard-admin/saya');
    await user.click(await screen.findByRole('button', { name: 'Keluar' }, LAZY));
    expect(
      await screen.findByRole('heading', { name: 'Masuk Dashboard Admin' }, LAZY),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem('possemar.token.admin')).toBeNull();
  });

  it.each([
    ['https://situs-lain.example', '/dashboard-admin'],
    ['/dashboard-admin/wilayah?periode=30h', '/dashboard-admin/wilayah?periode=30h'],
    ['/profil', '/dashboard-admin'],
  ])(
    'admin yang sudah masuk membuka Masuk admin dengan ?kembali=%s → %s',
    async (k, tujuan) => {
      await masukAdminUji('superuser');
      const router = buka(`/dashboard-admin/masuk?kembali=${encodeURIComponent(k)}`);
      await screen.findByRole('navigation', { name: 'Navigasi admin' }, LAZY);
      expect(alamat(router)).toBe(tujuan);
    },
    LAMA.timeout,
  );

  it('jawaban 401 SESI_BERAKHIR mengosongkan sesi admin saja', async () => {
    await masukUserUji();
    await masukAdminUji('admin');
    window.localStorage.setItem('possemar.token.admin', 'contoh-admin-3-v99');
    await expect(apiAnalitik.statusRingkasan()).rejects.toMatchObject({ kode: 'SESI_BERAKHIR' });
    expect(useSesiAdminStore.getState().status).toBe('tamu');
    expect(useSesiUserStore.getState().status).toBe('login');
  });
});

describe('tujuanKembali', () => {
  it.each([
    ['/profil/pesan', {}, '/profil/pesan'],
    ['https://situs-lain.example', {}, '/'],
    ['//situs-lain.example', {}, '/'],
    ['/\\situs-lain.example', {}, '/'],
    [null, { cadangan: '/x' }, '/x'],
    [
      '/dashboard-adminx',
      { awalan: '/dashboard-admin', cadangan: '/dashboard-admin' },
      '/dashboard-admin',
    ],
    ['/masuk?kembali=/profil', { tolak: ['/masuk'] }, '/'],
  ])('%s dengan %o → %s', (nilai, opsi, harapan) => {
    expect(tujuanKembali(nilai, opsi)).toBe(harapan);
  });
});

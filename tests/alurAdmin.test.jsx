import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import { MENU_ADMIN } from '@data/menuAdmin';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.18: uji alur tiga peran (daftar periksa per peran): menu, URL langsung ke setiap
// halaman admin (halaman terbuka atau 403 "tidak tersedia untuk peran Anda"), dan 404 admin.
// Isi tiap halaman sudah diuji di berkas tes halamannya.

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const LAMA = { timeout: 60_000 };
const SEMUA = ['superuser', 'admin', 'pemantau'];
const KELOLA = ['superuser', 'admin'];

// [alamat, judul halaman (h1), peran yang boleh, judul lain yang harus ada (opsional)]
const HALAMAN = [
  ['/dashboard-admin', 'Ringkasan', SEMUA],
  ['/dashboard-admin/wilayah', 'Peta Wilayah', SEMUA],
  ['/dashboard-admin/aspek/fasilitas_parkir', 'Analisis per Aspek', SEMUA],
  ['/dashboard-admin/kantor-pos', 'Per Kantor Pos', SEMUA],
  ['/dashboard-admin/kantor-pos/1', 'Per Kantor Pos', SEMUA, 'Kantor Pos Contoh Banyumanik 1'],
  ['/dashboard-admin/ulasan', 'Jelajah Ulasan', SEMUA],
  ['/dashboard-admin/pembaruan', 'Pembaruan Data', SEMUA],
  ['/dashboard-admin/data-kantor-pos', 'Kantor Pos & Target', KELOLA],
  ['/dashboard-admin/moderasi', 'Moderasi', KELOLA],
  ['/dashboard-admin/akun', 'Akun Admin', ['superuser']],
  ['/dashboard-admin/log', 'Log Aktivitas', ['superuser']],
  ['/dashboard-admin/saya', 'Profil saya', SEMUA],
];

beforeAll(() => muatHalamanAdmin(), 60_000);

const menuTampil = () =>
  within(screen.getByRole('navigation', { name: 'Navigasi admin' }))
    .getAllByRole('link')
    .map((a) => a.textContent.replace(/\d+\+?$/, '').trim());

const judul = (nama) => screen.findByRole('heading', { level: 1, name: nama }, LAZY);

describe.each(SEMUA)('Daftar periksa peran %s', (peran) => {
  it('menu sesuai peran; setiap URL langsung terbuka atau 403', LAMA, async () => {
    await masukAdminUji(peran);
    const router = tampilkanRute(RUTE, '/dashboard-admin');
    await judul('Ringkasan');
    const harapanMenu = MENU_ADMIN.flatMap((g) => g.item)
      .filter((m) => m.peran.includes(peran))
      .map((m) => m.label);
    expect(menuTampil()).toEqual(harapanMenu);

    for (const [alamat, nama, boleh, lain] of HALAMAN) {
      await act(() => router.navigate(alamat));
      if (boleh.includes(peran)) {
        expect(await judul(nama)).toBeInTheDocument();
        if (lain)
          expect(await screen.findByRole('heading', { name: lain }, LAZY)).toBeInTheDocument();
        expect(screen.queryByText('Halaman ini tidak tersedia untuk peran Anda.')).toBeNull();
      } else {
        expect(await judul('Halaman tidak tersedia')).toBeInTheDocument();
        expect(screen.getByRole('alert')).toHaveTextContent(
          'Halaman ini tidak tersedia untuk peran Anda.',
        );
      }
      // Sidebar tetap ada di halaman mana pun (bisa pindah tanpa tombol Kembali browser)
      expect(screen.getByRole('navigation', { name: 'Navigasi admin' })).toBeInTheDocument();
    }
  });
});

describe('404 admin', () => {
  it(
    'alamat, kantor pos, dan aspek yang tidak ada → "Halaman tidak ditemukan" + kembali ke Ringkasan',
    LAMA,
    async () => {
      const user = userEvent.setup();
      await masukAdminUji('pemantau');
      const router = tampilkanRute(RUTE, '/dashboard-admin/tidak-ada');
      for (const alamat of [
        '/dashboard-admin/tidak-ada',
        '/dashboard-admin/kantor-pos/99999',
        '/dashboard-admin/kantor-pos/abc',
        '/dashboard-admin/aspek/bukan-aspek',
        '/dashboard-admin/ringkasan/lama',
      ]) {
        await act(() => router.navigate(alamat));
        expect(await judul('Halaman tidak ditemukan')).toBeInTheDocument();
        expect(screen.getByText('404')).toBeInTheDocument();
      }
      await user.click(screen.getByRole('link', { name: 'Kembali ke Ringkasan' }));
      expect(await judul('Ringkasan')).toBeInTheDocument();
      expect(router.state.location.pathname).toBe('/dashboard-admin');
    },
  );
});

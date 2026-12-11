import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Sisipan 6.13.1: filter dilipat di layar sempit ("Filter (n)" membuka panel; n = jumlah filter
// aktif) dan tab Moderasi yang bisa digeser (tab aktif digeser ke layar). Tampilan dicek lewat
// tangkapan layar 375 px.

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };

beforeAll(() => muatHalamanAdmin(), 60_000);

// Layar sempit: semua kueri min-width tidak cocok (pola menuProfil.test.jsx)
beforeEach(() => {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  });
});
afterEach(() => {
  delete window.matchMedia;
});

const cari = (router) => Object.fromEntries(new URLSearchParams(router.state.location.search));

describe('Layar sempit (HP)', () => {
  it('Jelajah Ulasan: "Filter (n)" membuka panel; kata kunci tetap di luar; Escape menutup dan fokus kembali', async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin');
    const router = tampilkanRute(
      RUTE,
      '/dashboard-admin/ulasan?periode=30h&q=parkir&aspek=fasilitas_parkir&sentimen=negative&bintang=1,2',
    );
    const tombol = await screen.findByRole('button', { name: 'Filter (4)' }, LAZY);
    expect(screen.getByRole('searchbox', { name: 'Kata kunci' })).toHaveValue('parkir');
    expect(screen.queryByRole('combobox', { name: 'Aspek' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Periode & sumber (1)' })).toBeInTheDocument();

    await user.click(tombol);
    const panel = screen.getByRole('dialog', { name: 'Filter' });
    expect(within(panel).getByRole('combobox', { name: 'Aspek' })).toHaveValue('fasilitas_parkir');
    await user.selectOptions(within(panel).getByRole('combobox', { name: 'Sentimen' }), 'Positif');
    await waitFor(() => expect(cari(router).sentimen).toBe('positive'));

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByRole('button', { name: 'Filter (4)' })).toHaveFocus();
  });

  it('Per Kantor Pos dan Moderasi: n menghitung filter aktif saja', async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin');
    tampilkanRute(
      RUTE,
      '/dashboard-admin/kantor-pos?kecamatan=8&saring=perhatian&aspek=fasilitas_parkir&urut=nama',
    );
    // kolom aspek dan urutan bukan filter: hanya kecamatan + saringan cepat
    await user.click(await screen.findByRole('button', { name: 'Filter (2)' }, LAZY));
    const panel = screen.getByRole('dialog', { name: 'Filter' });
    expect(within(panel).getByRole('group', { name: 'Saringan cepat' })).toBeInTheDocument();
  });

  it('Moderasi: tab "Jenis laporan" bisa digeser; tab aktif digeser ke layar; saringan dilipat', async () => {
    const user = userEvent.setup();
    const geser = vi.fn();
    const asli = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = geser;
    try {
      await masukAdminUji('admin');
      tampilkanRute(RUTE, '/dashboard-admin/moderasi?ditinjau=sudah');
      await screen.findByRole('tablist', { name: 'Jenis laporan' }, LAZY);
      expect(screen.getByRole('button', { name: 'Filter (1)' })).toBeInTheDocument();
      geser.mockClear();
      const tab = screen.getByRole('tab', { name: /^Ulasan Disembunyikan/ });
      await user.click(tab);
      await waitFor(() => expect(geser).toHaveBeenCalled());
      expect(geser.mock.contexts.at(-1)).toBe(
        screen.getByRole('tab', { name: /^Ulasan Disembunyikan/ }),
      );
    } finally {
      Element.prototype.scrollIntoView = asli;
    }
  });
});

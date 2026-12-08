import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import ruteUser from '@routes/ruteUser';
import { useSesiUserStore } from '@stores/sesiUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

// Layar tiruan: lebar < 1024 px sampai `ubahLebar(true)`
let desktop = false;
let pendengar = [];
const ubahLebar = (lebar) => {
  desktop = lebar;
  pendengar.forEach((f) => f());
};

beforeEach(() => {
  desktop = false;
  pendengar = [];
  window.matchMedia = (query) => ({
    media: query,
    get matches() {
      return query.includes('min-width: 1024px') ? desktop : false;
    },
    addEventListener: (_, f) => pendengar.push(f),
    removeEventListener: (_, f) => {
      pendengar = pendengar.filter((x) => x !== f);
    },
  });
});

afterEach(() => {
  delete window.matchMedia;
});

const buka = async (alamat = '/profil/ulasan') => {
  await masukUserUji();
  const router = tampilkanRute(ruteUser, alamat);
  const hamburger = await screen.findByRole('button', { name: /^Menu profil/ });
  return { router, hamburger };
};

describe('Menu profil di layar < 1024 px', () => {
  it('hamburger membuka panel: aria-expanded, fokus masuk, menu aktif, Keluar paling bawah', async () => {
    const user = userEvent.setup();
    const { hamburger } = await buka();
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
    expect(hamburger).toHaveAttribute('aria-controls', 'panel-menu-profil');

    await user.click(hamburger);
    const panel = screen.getByRole('dialog', { name: 'Menu profil' });
    expect(panel).toHaveAttribute('id', 'panel-menu-profil');
    expect(hamburger).toHaveAttribute('aria-expanded', 'true');
    expect(document.body.style.overflow).toBe('hidden');

    const menu = within(panel).getByRole('navigation', { name: 'Menu profil' });
    expect(within(menu).getAllByRole('link')).toHaveLength(7);
    expect(within(menu).getByRole('link', { name: 'Profil' })).toHaveFocus();
    expect(within(menu).getByRole('link', { name: 'Ulasan saya' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(panel).getByText('Budi Santoso')).toBeInTheDocument();

    const keluar = within(panel).getByRole('button', { name: 'Keluar' });
    expect(keluar.parentElement).toHaveClass('border-t');
    expect(menu.compareDocumentPosition(keluar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('Esc menutup panel; fokus kembali ke hamburger', async () => {
    const user = userEvent.setup();
    const { hamburger } = await buka();
    await user.click(hamburger);
    expect(screen.getByRole('dialog', { name: 'Menu profil' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Menu profil' })).not.toBeInTheDocument();
    expect(hamburger).toHaveFocus();
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
    expect(document.body.style.overflow).toBe('');
  });

  it('tombol tutup dan klik lapisan menutup panel', async () => {
    const user = userEvent.setup();
    const { hamburger } = await buka();
    await user.click(hamburger);
    await user.click(
      within(screen.getByRole('dialog', { name: 'Menu profil' })).getByRole('button', {
        name: 'Tutup',
      }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(hamburger);
    fireEvent.mouseDown(screen.getByTestId('lapisan-modal'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(hamburger).toHaveFocus();
  });

  it('memilih menu menutup panel dan pindah halaman', async () => {
    const user = userEvent.setup();
    const { router, hamburger } = await buka();
    await user.click(hamburger);
    const panel = screen.getByRole('dialog', { name: 'Menu profil' });
    await user.click(within(panel).getByRole('link', { name: 'Favorit' }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/profil/favorit'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Favorit', level: 1 })).toBeVisible();
    expect(within(hamburger.parentElement).getByText('Favorit')).toBeInTheDocument();
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
  });

  it('Keluar dari panel: sesi berakhir, ke Beranda', async () => {
    const user = userEvent.setup();
    const { router, hamburger } = await buka();
    await user.click(hamburger);
    await user.click(
      within(screen.getByRole('dialog', { name: 'Menu profil' })).getByRole('button', {
        name: 'Keluar',
      }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
    expect(useSesiUserStore.getState().status).toBe('tamu');
  });

  it('panel menutup sendiri bila layar dilebarkan ke >= 1024 px', async () => {
    const user = userEvent.setup();
    const { hamburger } = await buka();
    await user.click(hamburger);
    expect(screen.getByRole('dialog', { name: 'Menu profil' })).toBeInTheDocument();

    act(() => ubahLebar(true));
    expect(screen.queryByRole('dialog', { name: 'Menu profil' })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');

    act(() => ubahLebar(false));
    expect(screen.queryByRole('dialog', { name: 'Menu profil' })).not.toBeInTheDocument();
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
  });

  it('Tab terkunci di dalam panel', async () => {
    const user = userEvent.setup();
    const { hamburger } = await buka();
    await user.click(hamburger);
    const panel = screen.getByRole('dialog', { name: 'Menu profil' });
    const tutup = within(panel).getByRole('button', { name: 'Tutup' });
    tutup.focus();
    await user.tab();
    expect(within(panel).getByRole('link', { name: 'Profil' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(tutup).toHaveFocus();
  });
});

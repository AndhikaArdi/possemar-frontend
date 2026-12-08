import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import ruteUser from '@routes/ruteUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

beforeEach(() => {
  window.Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  delete window.Element.prototype.scrollIntoView;
});

const db = () => klien.defaults.adapter.db();
const notifDb = (id) => db().notifikasi.find((n) => n.id === id);
const lokasi = (router) => `${router.state.location.pathname}${router.state.location.search}`;
const menuSamping = (nama) =>
  within(screen.getAllByRole('navigation', { name: 'Menu profil' })[0]).getByRole('link', {
    name: new RegExp(`^${nama}`),
  });

describe('Menu Notifikasi', () => {
  it('saring Belum dibaca; membuka notifikasi menandai dibaca dan badge berkurang', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const router = tampilkanRute(ruteUser, '/profil/notifikasi');

    expect(await screen.findByRole('heading', { name: 'Notifikasi', level: 1 })).toBeVisible();
    const daftar = await screen.findAllByRole('listitem');
    expect(daftar).toHaveLength(3);
    await waitFor(() =>
      expect(menuSamping('Notifikasi')).toHaveTextContent(/2 notifikasi belum dibaca/),
    );
    expect(screen.getByRole('button', { name: /^Menu profil, 2 belum dibaca/ })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Belum dibaca 2' }));
    await waitFor(() => expect(lokasi(router)).toBe('/profil/notifikasi?saring=belum'));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Belum dibaca 2' })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    );
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(2));

    const sembunyi = screen.getByRole('link', { name: /Ulasan Anda untuk .* disembunyikan/ });
    expect(sembunyi).toHaveTextContent('Belum dibaca:');
    expect(sembunyi).toHaveTextContent('Buka Ulasan saya');
    await user.click(sembunyi);

    await waitFor(() => expect(lokasi(router)).toBe('/profil/ulasan?ulasan=4002'));
    expect(notifDb(104).dibaca_pada).not.toBeNull();
    await waitFor(() =>
      expect(menuSamping('Notifikasi')).toHaveTextContent(/1 notifikasi belum dibaca/),
    );
    const baris = await screen.findByRole('heading', { name: /Tembalang 3/, level: 2 });
    expect(baris.closest('li')).toHaveClass('bg-terpilih');
  });

  it('Tandai semua dibaca: semua tanpa penanda, tombol tetap tampil redup', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    tampilkanRute(ruteUser, '/profil/notifikasi?saring=belum');
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(2));

    const tombol = screen.getByRole('button', { name: 'Tandai semua dibaca' });
    await user.click(tombol);
    expect(await screen.findByText('Semua notifikasi sudah dibaca')).toBeInTheDocument();
    await waitFor(() => expect(tombol).toHaveAttribute('aria-disabled', 'true'));
    expect(db().notifikasi.filter((n) => n.pengguna_id === 7 && !n.dibaca_pada)).toHaveLength(0);
    await waitFor(() => expect(menuSamping('Notifikasi')).toHaveTextContent(/^Notifikasi$/));

    await user.click(screen.getByRole('button', { name: 'Semua' }));
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(3));
    expect(screen.queryByText('Belum dibaca:')).not.toBeInTheDocument();
  });
});

describe('Menu Pesan diterima', () => {
  it('daftar surat; membuka surat menandai notifikasinya dibaca', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const router = tampilkanRute(ruteUser, '/profil/pesan');

    const kotak = await screen.findByRole('region', { name: 'Kotak pesan' });
    expect(within(kotak).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Pilih pesan di kiri untuk membacanya.')).toBeInTheDocument();
    await waitFor(() =>
      expect(menuSamping('Pesan diterima')).toHaveTextContent(/1 pesan belum dibaca/),
    );

    const baru = within(kotak).getByRole('link', { name: /Data jam buka sudah kami perbaiki/ });
    expect(baru).toHaveTextContent('Belum dibaca:');
    expect(baru).toHaveTextContent('#LS-0042 · Data kantor pos salah');
    await user.click(baru);

    await waitFor(() => expect(lokasi(router)).toBe('/profil/pesan/31'));
    const surat = await screen.findByRole('article', { name: 'Data jam buka sudah kami perbaiki' });
    await waitFor(() => expect(within(surat).getByRole('heading', { level: 2 })).toHaveFocus());
    expect(within(surat).getByText('Tim PosSemar')).toBeInTheDocument();
    expect(within(surat).getByText('PESAN RESMI')).toBeInTheDocument();
    expect(within(surat).getByText('Budi Santoso')).toBeInTheDocument();
    expect(surat).toHaveTextContent('Membalas pesan Anda · #LS-0042 · Data kantor pos salah');
    expect(within(surat).getByRole('note')).toHaveTextContent('Pesan ini tidak bisa dibalas.');
    expect(within(surat).getByRole('link', { name: 'Laporan & Saran' })).toHaveAttribute(
      'href',
      '/laporan-saran',
    );

    expect(notifDb(105).dibaca_pada).not.toBeNull();
    await waitFor(() =>
      expect(
        within(screen.getByRole('region', { name: 'Kotak pesan' })).getByRole('link', {
          name: /Data jam buka/,
        }),
      ).not.toHaveTextContent('Belum dibaca:'),
    );
    await waitFor(() =>
      expect(menuSamping('Pesan diterima')).toHaveTextContent(/^Pesan diterima$/),
    );
    expect(menuSamping('Notifikasi')).toHaveTextContent(/1 notifikasi belum dibaca/);
  });

  it('alamat surat langsung: surat terpilih ditandai, ada tautan kembali ke daftar', async () => {
    await masukUserUji();
    tampilkanRute(ruteUser, '/profil/pesan/27');
    expect(
      await screen.findByRole('article', { name: 'Terima kasih atas saran Anda' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kembali ke daftar pesan' })).toHaveAttribute(
      'href',
      '/profil/pesan',
    );
    const kotak = await screen.findByRole('region', { name: 'Kotak pesan' });
    await waitFor(() =>
      expect(within(kotak).getByRole('link', { name: /Terima kasih atas saran/ })).toHaveAttribute(
        'aria-current',
        'page',
      ),
    );
    expect(screen.getByRole('button', { name: /^Menu profil/ }).parentElement).toHaveTextContent(
      'Pesan diterima',
    );
  });

  it('surat milik orang lain atau tidak ada → "Pesan tidak ditemukan"', async () => {
    await masukUserUji();
    tampilkanRute(ruteUser, '/profil/pesan/999');
    expect(await screen.findByText('Pesan tidak ditemukan')).toBeInTheDocument();
  });

  it('kosong: ajakan ke Laporan & Saran', async () => {
    await masukUserUji();
    db().balasan = [];
    tampilkanRute(ruteUser, '/profil/pesan');
    expect(await screen.findByText('Belum ada pesan')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Laporan & Saran' })).toHaveAttribute(
      'href',
      '/laporan-saran',
    );
  });
});

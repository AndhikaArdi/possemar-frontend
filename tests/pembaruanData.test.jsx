import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as apiPekerjaan from '@apis/admin/pekerjaan';
import klien from '@apis/client';
import queryClient from '@apis/queryClient';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.3: hanya kriteria "selesai bila". Tampilan kartu dan tabel dicek lewat tangkapan layar.

vi.mock('sweetalert2', () => ({ default: { fire: async () => ({ isConfirmed: true }) } }));

const RUTE = [...ruteUser, ruteAdmin];

beforeAll(() => muatHalamanAdmin(), 60_000);
const LAZY = { timeout: 10_000 };
const ALAMAT = '/dashboard-admin/pembaruan';

const db = () => klien.defaults.adapter.db();
const langkahSekarang = () => document.querySelector('[aria-current="step"]')?.textContent ?? '';
const idDiUrl = (router) =>
  Number(new URLSearchParams(router.state.location.search).get('pekerjaan')) || null;

// Memajukan jam pekerjaan tiruan tanpa menunggu: geser `mulai` ke belakang, lalu muat ulang
// query pekerjaan (sama dengan satu putaran polling 5 detik)
const majukan = async (job, detik) => {
  job.mulai = new Date(Date.now() - detik * 1000).toISOString();
  await act(() => queryClient.refetchQueries({ queryKey: ['admin', 'pekerjaan'] }));
};

describe('Pembaruan Data · Perbarui Data', () => {
  it('seluruh tahap tampil berurutan lewat polling, lalu layar hasil', async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin');
    const router = tampilkanRute(RUTE, ALAMAT);

    await user.click(await screen.findByRole('button', { name: 'Perbarui Data' }, LAZY));
    const dialog = await screen.findByRole('dialog', { name: 'Jalankan Perbarui Data?' });
    await user.click(within(dialog).getByRole('button', { name: 'Mulai Perbarui Data' }));

    await waitFor(() => expect(idDiUrl(router)).not.toBeNull());
    await waitFor(() => expect(langkahSekarang()).toMatch('Menyiapkan'));
    const job = db().pekerjaan.find((p) => p.id === idDiUrl(router));

    for (const [detik, langkah] of [
      [30, 'Scraping'],
      [67, 'Mengunduh'],
      [72, 'Memvalidasi'],
      [85, 'Menyimpan'],
    ]) {
      await majukan(job, detik);
      await waitFor(() => expect(langkahSekarang()).toMatch(langkah));
    }

    await majukan(job, 100);
    expect(
      await screen.findByRole('heading', { name: 'Perbarui Data selesai' }, LAZY),
    ).toBeInTheDocument();
    expect(idDiUrl(router)).toBe(job.id);
  });

  it('refresh di tengah pekerjaan tetap menampilkan kemajuan (dibaca dari server)', async () => {
    await masukAdminUji('admin');
    await apiPekerjaan.perbaruiData({ tetap_jalankan: true }, 'kunci-uji-refresh');
    const router = tampilkanRute(RUTE, ALAMAT);

    expect(
      await screen.findByRole('heading', { name: 'Scraping di Apify' }, LAZY),
    ).toBeInTheDocument();
    await waitFor(() => expect(idDiUrl(router)).not.toBeNull());
    expect(screen.queryByRole('button', { name: 'Perbarui Data' })).not.toBeInTheDocument();
  });

  it('tombol nonaktif dengan keterangan saat pekerjaan lain berjalan', async () => {
    await masukAdminUji('admin');
    await apiPekerjaan.jalankanAnalisis({ mode: 'biasa' }, 'kunci-uji-analisis');
    tampilkanRute(RUTE, ALAMAT);

    const tombol = await screen.findByRole('button', { name: 'Perbarui Data' }, LAZY);
    expect(tombol).toBeDisabled();
    expect(screen.getByText('Update Analisis sedang berjalan.')).toBeInTheDocument();
    expect(screen.getByText('Menunggu Update Analisis selesai.')).toBeInTheDocument();
  });

  it('Pemantau melihat kartu status tanpa tombol Perbarui Data', async () => {
    await masukAdminUji('pemantau');
    tampilkanRute(RUTE, ALAMAT);

    expect(
      await screen.findByRole('heading', { name: 'Perbarui data Google Maps' }, LAZY),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Perbarui Data' })).not.toBeInTheDocument();
  });
});

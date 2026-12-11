import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as apiPekerjaan from '@apis/admin/pekerjaan';
import klien from '@apis/client';
import { DETIK_PER_BATCH } from '@apis/mock/pekerjaan';
import queryClient from '@apis/queryClient';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.4: kriteria "selesai bila" (penanda di semua halaman admin; Pemantau tanpa tombol dan
// log) + alur inti tab Update Analisis. Tampilan kartu dan tabel dicek lewat tangkapan layar.

vi.mock('sweetalert2', () => ({ default: { fire: async () => ({ isConfirmed: true }) } }));

const RUTE = [...ruteUser, ruteAdmin];

beforeAll(() => muatHalamanAdmin(), 60_000);
const LAZY = { timeout: 10_000 };

const db = () => klien.defaults.adapter.db();
const langkahSekarang = () => document.querySelector('[aria-current="step"]')?.textContent ?? '';
const cari = (router) => new URLSearchParams(router.state.location.search);
const idDiUrl = (router) => Number(cari(router).get('pekerjaan')) || null;
const penanda = () => screen.queryByRole('button', { name: /^Update Analisis: .*Buka kemajuan/ });

// Memajukan jam pekerjaan tiruan: geser `mulai` ke belakang, lalu muat ulang query pekerjaan
const majukan = async (job, detik) => {
  job.mulai = new Date(Date.now() - detik * 1000).toISOString();
  await act(() => queryClient.refetchQueries({ queryKey: ['admin', 'pekerjaan'] }));
};

describe('Penanda pekerjaan di bilah atas', () => {
  it('muncul di semua halaman admin saat pekerjaan berjalan, membuka kemajuannya, lalu hilang', async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin');
    const { data: mulai } = await apiPekerjaan.jalankanAnalisis({}, 'kunci-uji-penanda');
    const router = tampilkanRute(RUTE, '/dashboard-admin');

    expect(await screen.findByRole('heading', { name: 'Ringkasan' }, LAZY)).toBeInTheDocument();
    await waitFor(() => expect(penanda()).toBeInTheDocument());

    for (const alamat of ['/dashboard-admin/wilayah', '/dashboard-admin/saya']) {
      await act(() => router.navigate(alamat));
      await waitFor(() => expect(router.state.location.pathname).toBe(alamat));
      await waitFor(() => expect(penanda()).toBeInTheDocument());
    }

    await user.click(penanda());
    await waitFor(() => expect(router.state.location.pathname).toBe('/dashboard-admin/pembaruan'));
    expect(cari(router).get('tab')).toBe('analisis');
    expect(idDiUrl(router)).toBe(mulai.id);
    expect(
      await screen.findByRole('heading', { name: 'Analisis berjalan' }, LAZY),
    ).toBeInTheDocument();

    await majukan(
      db().pekerjaan.find((p) => p.id === mulai.id),
      600,
    );
    await waitFor(() => expect(penanda()).not.toBeInTheDocument());
  });
});

describe('Pembaruan Data · Update Analisis', () => {
  it('antrean → dialog → batch berjalan → layar hasil dengan perubahan skor', async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin');
    const router = tampilkanRute(RUTE, '/dashboard-admin/pembaruan?tab=analisis');

    expect(
      await screen.findByRole('heading', { name: 'Review yang perlu dianalisis' }, LAZY),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Jalankan Update Analisis' }));
    const dialog = await screen.findByRole('dialog', { name: 'Jalankan Update Analisis?' });
    await user.click(within(dialog).getByRole('button', { name: 'Mulai Update Analisis' }));

    await waitFor(() => expect(idDiUrl(router)).not.toBeNull());
    await waitFor(() => expect(langkahSekarang()).toMatch('Bangunkan ML'));
    const job = db().pekerjaan.find((p) => p.id === idDiUrl(router));
    const akhirBatch = 10 + DETIK_PER_BATCH * job.sim.batchTotal;

    await majukan(job, 9);
    await waitFor(() => expect(langkahSekarang()).toMatch('Ambil review'));
    await majukan(job, 15);
    await waitFor(() => expect(langkahSekarang()).toMatch('Analisis per batch'));
    expect(await screen.findByText(/^Batch \d+ dari \d+$/)).toBeInTheDocument();
    await majukan(job, akhirBatch + 1);
    await waitFor(() => expect(langkahSekarang()).toMatch('Hitung statistik'));

    await majukan(job, akhirBatch + 60);
    expect(
      await screen.findByRole('heading', { name: 'Update Analisis selesai' }, LAZY),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('table', { name: 'Perubahan skor karena Update Analisis' }),
    ).toBeInTheDocument();
    expect(idDiUrl(router)).toBe(job.id);
  });
});

describe('Aturan peran Pemantau', () => {
  it('tanpa tombol jalankan di Update Analisis; tanpa Batalkan dan tanpa log saat Perbarui Data berjalan', async () => {
    await masukAdminUji('admin');
    await apiPekerjaan.perbaruiData({ tetap_jalankan: true }, 'kunci-uji-pemantau');
    await masukAdminUji('pemantau');
    const router = tampilkanRute(RUTE, '/dashboard-admin/pembaruan?tab=analisis');

    expect(
      await screen.findByRole('heading', { name: 'Review yang perlu dianalisis' }, LAZY),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Jalankan Update Analisis' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Analisis ulang versi lama' }),
    ).not.toBeInTheDocument();

    await act(() => router.navigate('/dashboard-admin/pembaruan'));
    expect(
      await screen.findByRole('heading', { name: 'Scraping di Apify' }, LAZY),
    ).toBeInTheDocument();
    expect(screen.getByText('Detail teknis run')).toBeInTheDocument();
    expect(screen.queryByText('Log ringkas Apify')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Batalkan scraping' })).not.toBeInTheDocument();
  });
});

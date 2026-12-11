import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import * as apiPekerjaan from '@apis/admin/pekerjaan';
import klien from '@apis/client';
import queryClient from '@apis/queryClient';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.6: kriteria "selesai bila" (8 bagian; antrean tidak dirender untuk Pemantau; klik KPI
// % negatif membuka Jelajah berfilter) + muat ulang angka setelah pekerjaan selesai. Isi kartu,
// grafik, dan heatmap dicek lewat tangkapan layar.

const RUTE = [...ruteUser, ruteAdmin];

beforeAll(() => muatHalamanAdmin(), 60_000);
const LAZY = { timeout: 10_000 };

const BAGIAN = [
  'Aspek paling bermasalah',
  'Tren bulanan',
  'Perlu perhatian',
  'Skor kecamatan × aspek',
  'Ulasan negatif terbaru',
  'Status data',
];

const tungguIsi = async () => {
  expect(await screen.findByRole('region', { name: 'Angka utama' }, LAZY)).toBeInTheDocument();
  await screen.findByRole('heading', { name: 'Status data' }, LAZY);
};

describe('Ringkasan', () => {
  it('Admin melihat 8 bagian: KPI, aspek, tren, perlu perhatian, heatmap, ulasan, status, antrean', async () => {
    await masukAdminUji('admin');
    tampilkanRute(RUTE, '/dashboard-admin');
    await tungguIsi();
    BAGIAN.forEach((judul) =>
      expect(screen.getByRole('heading', { name: judul })).toBeInTheDocument(),
    );
    expect(
      await screen.findByRole('heading', { name: 'Antrean moderasi' }, LAZY),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Perbarui analisis' })).toBeInTheDocument();
  });

  it('Pemantau: antrean moderasi dan tombol ke Pembaruan Data tidak dirender', async () => {
    await masukAdminUji('pemantau');
    tampilkanRute(RUTE, '/dashboard-admin');
    await tungguIsi();
    BAGIAN.forEach((judul) =>
      expect(screen.getByRole('heading', { name: judul })).toBeInTheDocument(),
    );
    expect(screen.queryByRole('heading', { name: 'Antrean moderasi' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Perbarui analisis' })).toBeNull();
    expect(screen.getByRole('button', { name: 'riwayat pembaruan' })).toBeInTheDocument();
  });

  it('klik KPI % sebutan negatif → Jelajah Ulasan sentimen negatif dengan periode yang sama', async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin');
    const router = tampilkanRute(RUTE, '/dashboard-admin?periode=30h&sumber=web');
    const kpi = await screen.findByRole('region', { name: 'Angka utama' }, LAZY);
    await user.click(within(kpi).getByRole('button', { name: /% sebutan negatif/ }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/dashboard-admin/ulasan'));
    const cari = new URLSearchParams(router.state.location.search);
    expect(Object.fromEntries(cari)).toEqual({
      periode: '30h',
      sumber: 'web',
      sentimen: 'negative',
    });
  });

  it('setelah pekerjaan selesai, angka Ringkasan dimuat ulang', async () => {
    await masukAdminUji('admin');
    const { data: mulai } = await apiPekerjaan.jalankanAnalisis({}, 'kunci-uji-ringkasan');
    const asli = klien.defaults.adapter;
    let permintaanRingkasan = 0;
    const bungkus = (config) => {
      if (config.url === '/admin/ringkasan') permintaanRingkasan += 1;
      return asli(config);
    };
    bungkus.db = asli.db;
    klien.defaults.adapter = bungkus;

    tampilkanRute(RUTE, '/dashboard-admin');
    await tungguIsi();
    expect(await screen.findByRole('button', { name: 'Lihat kemajuan' }, LAZY)).toBeInTheDocument();
    const sebelum = permintaanRingkasan;

    const job = asli.db().pekerjaan.find((p) => p.id === mulai.id);
    job.mulai = new Date(Date.now() - 600_000).toISOString();
    await act(() => queryClient.refetchQueries({ queryKey: ['admin', 'ringkasan-status'] }));
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Lihat kemajuan' })).toBeNull(),
    );
    await waitFor(() => expect(permintaanRingkasan).toBeGreaterThan(sebelum));
  });
});

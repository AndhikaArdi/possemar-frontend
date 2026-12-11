import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as apiLaporan from '@apis/admin/laporan';
import klien from '@apis/client';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.11: kriteria "selesai bila" (menyembunyikan otomatis menandai laporannya sudah
// ditinjau; saringan Belum/Sudah/Semua) dan logika penting: tandai ditinjau sekali kirim, pilihan
// di URL. Tampilan dicek lewat tangkapan layar.

vi.mock('sweetalert2', () => ({ default: { fire: async () => ({ isConfirmed: true }) } }));

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const ALAMAT = '/dashboard-admin/moderasi';

beforeAll(() => muatHalamanAdmin(), 60_000);

const catatPost = () => {
  const asli = klien.defaults.adapter;
  const catatan = [];
  const bungkus = async (config) => {
    if (config.method === 'post') catatan.push(config.url);
    return asli(config);
  };
  bungkus.db = asli.db;
  klien.defaults.adapter = bungkus;
  return { catatan, pulihkan: () => (klien.defaults.adapter = asli) };
};

const cari = (router) => Object.fromEntries(new URLSearchParams(router.state.location.search));
const saring = () => screen.getAllByRole('group', { name: 'Saring status tinjauan' })[0];
const daftarUlasan = () => screen.getByRole('region', { name: 'Ulasan yang dilaporkan' });
const barisUlasan = () =>
  within(daftarUlasan())
    .queryAllByRole('button')
    .filter((b) => b.closest('li'));

const buka = async (alamat = ALAMAT) => {
  await masukAdminUji('admin');
  const router = tampilkanRute(RUTE, alamat);
  await screen.findByRole('tablist', { name: 'Jenis laporan' }, LAZY);
  return router;
};

describe('Moderasi: Laporan Ulasan dan Laporan Data Tempat', () => {
  it('saringan Belum (bawaan, dengan jumlah) / Sudah / Semua dan urutan di URL dan dipakai A-46', async () => {
    const user = userEvent.setup();
    const router = await buka();
    const belum = (await apiLaporan.laporanUlasan({ ditinjau: 'belum' })).data;
    const semua = (await apiLaporan.laporanUlasan({ ditinjau: 'semua' })).data;
    // Angka di chip dan tab = jumlah laporan belum ditinjau (A-21), daftar = per ulasan
    const nLaporan = belum.reduce((n, r) => n + r.belum_ditinjau, 0);
    await waitFor(() =>
      expect(
        within(saring()).getByRole('button', { name: `Belum ditinjau · ${nLaporan} laporan` }),
      ).toHaveAttribute('aria-pressed', 'true'),
    );
    await waitFor(() => expect(barisUlasan()).toHaveLength(belum.length));
    expect(
      screen.getByRole('tab', { name: `Laporan Ulasan · ${nLaporan} laporan belum ditinjau` }),
    ).toHaveAttribute('aria-selected', 'true');

    await user.click(within(saring()).getByRole('button', { name: 'Semua' }));
    await waitFor(() => expect(cari(router)).toEqual({ ditinjau: 'semua' }));
    await waitFor(() => expect(barisUlasan()).toHaveLength(semua.length));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Urutkan' }), 'Laporan terbaru');
    await waitFor(() => expect(cari(router)).toEqual({ ditinjau: 'semua', urut: 'terbaru' }));

    await user.click(screen.getByRole('tab', { name: /^Laporan Data Tempat/ }));
    await waitFor(() => expect(cari(router)).toEqual({ tab: 'laporan-tempat' }));
  });

  it('menyembunyikan dari panel otomatis menandai laporannya ditinjau: pindah dari Belum ke Sudah', async () => {
    const user = userEvent.setup();
    const router = await buka();
    await waitFor(() => expect(barisUlasan().length).toBeGreaterThan(0));
    const belumAwal = barisUlasan().length;
    const daftarBelum = (await apiLaporan.laporanUlasan({ ditinjau: 'belum' })).data;
    const nLaporan = daftarBelum.reduce((n, r) => n + r.belum_ditinjau, 0);
    const target = daftarBelum.find((r) => r.ulasan.status_tampil === 'tampil');
    await user.click(barisUlasan().find((b) => b.textContent.includes(target.ulasan.cuplikan)));
    await waitFor(() => expect(cari(router).buka).toBe(String(target.ulasan.id)));
    await user.click(await screen.findByRole('button', { name: 'Sembunyikan ulasan' }, LAZY));
    const dialog = screen.getByRole('dialog', { name: 'Sembunyikan ulasan ini?' });
    await user.click(within(dialog).getByRole('radio', { name: 'Spam atau promosi' }));
    await user.click(within(dialog).getByRole('button', { name: 'Sembunyikan' }));

    expect(await screen.findByText('Sudah disembunyikan')).toBeInTheDocument();
    await waitFor(() => expect(barisUlasan()).toHaveLength(belumAwal - 1));
    await waitFor(() =>
      expect(
        within(saring()).getByRole('button', {
          name: `Belum ditinjau · ${nLaporan - target.belum_ditinjau} laporan`,
        }),
      ).toBeInTheDocument(),
    );

    await user.click(within(saring()).getByRole('button', { name: 'Sudah ditinjau' }));
    await waitFor(() =>
      expect(
        barisUlasan().find((b) => b.textContent.includes(target.ulasan.cuplikan)),
      ).toHaveTextContent('Disembunyikan'),
    );
  });

  it('Tandai sudah ditinjau: dua klik cepat = satu kiriman, ulasan tetap tampil dan pindah ke Sudah', async () => {
    const user = userEvent.setup();
    await buka();
    const target = (await apiLaporan.laporanUlasan({ ditinjau: 'belum' })).data.find(
      (r) => r.ulasan.status_tampil === 'tampil',
    );
    await waitFor(() => expect(barisUlasan().length).toBeGreaterThan(0));
    await user.click(barisUlasan().find((b) => b.textContent.includes(target.ulasan.cuplikan)));
    const tombol = await screen.findByRole(
      'button',
      { name: 'Tandai sudah ditinjau (tidak perlu tindakan)' },
      LAZY,
    );
    const rekam = catatPost();
    try {
      fireEvent.click(tombol);
      fireEvent.click(tombol);
      expect(
        await screen.findByText(/^Sudah ditinjau oleh .*Ulasan tetap tampil\.$/),
      ).toBeInTheDocument();
      expect(rekam.catatan).toEqual([`/admin/laporan-ulasan/${target.ulasan.id}/ditinjau`]);
    } finally {
      rekam.pulihkan();
    }
    await waitFor(() =>
      expect(barisUlasan().some((b) => b.textContent.includes(target.ulasan.cuplikan))).toBe(false),
    );
  });

  it('Laporan Data Tempat: saringan, tandai ditinjau sekali kirim, Ubah data membawa id laporan', async () => {
    const user = userEvent.setup();
    const router = await buka(`${ALAMAT}?tab=laporan-tempat`);
    const belum = (await apiLaporan.laporanTempat({ ditinjau: 'belum' })).data;
    const tabel = await screen.findByRole('table', { name: 'Laporan data tempat' }, LAZY);
    await waitFor(() => expect(within(tabel).getAllByRole('row')).toHaveLength(belum.length + 1));

    const tombol = within(tabel).getAllByRole('button', { name: 'Tandai sudah ditinjau' })[0];
    const rekam = catatPost();
    try {
      fireEvent.click(tombol);
      fireEvent.click(tombol);
      await waitFor(() =>
        expect(
          within(screen.getByRole('table', { name: 'Laporan data tempat' })).getAllByRole('row'),
        ).toHaveLength(belum.length),
      );
      expect(rekam.catatan).toEqual([`/admin/laporan-tempat/${belum[0].id}/ditinjau`]);
    } finally {
      rekam.pulihkan();
    }

    await user.click(within(saring()).getByRole('button', { name: 'Sudah ditinjau' }));
    await waitFor(() => expect(cari(router)).toEqual({ tab: 'laporan-tempat', ditinjau: 'sudah' }));
    const sudah = await screen.findByRole('table', { name: 'Laporan data tempat' }, LAZY);
    await waitFor(() =>
      expect(within(sudah).getAllByText('Sudah ditinjau').length).toBeGreaterThan(1),
    );
    await user.click(within(sudah).getAllByRole('button', { name: 'Ubah data kantor pos' })[0]);
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/dashboard-admin/data-kantor-pos'),
    );
    expect(cari(router)).toMatchObject({ ubah: expect.any(String), laporan: expect.any(String) });
  });
});

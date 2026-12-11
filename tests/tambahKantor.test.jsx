import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import { KECAMATAN } from '@data/kecamatan';
import queryClient from '@apis/queryClient';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.15: kriteria "selesai bila" (format Place ID dan tautan tanpa Place ID ditolak dengan
// teks KP 4 tanpa request; pratinjau bisa dibuka ulang) dan logika penting: satu A-65 walau klik
// ganda, simpan sekali dengan kecamatan pilihan, batalkan hasil tercatat "dibatalkan".
// Tampilan langkah dan peta dicek lewat tangkapan layar.

vi.hoisted(() => {
  window.SVGSVGElement.prototype.createSVGRect = () => ({});
});
vi.mock('sweetalert2', () => ({ default: { fire: async () => ({ isConfirmed: true }) } }));

const GEOJSON = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/data/kecamatan-semarang.geojson'), 'utf8'),
);
const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const ALAMAT = '/dashboard-admin/data-kantor-pos';
const PLACE_ID_BARU = 'ChIJContohTambahBaru0000001';

beforeAll(() => muatHalamanAdmin(), 60_000);
beforeEach(() => {
  lupakanBatasKecamatan();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => GEOJSON }));
});
afterEach(() => vi.unstubAllGlobals());

const catatTulis = () => {
  const asli = klien.defaults.adapter;
  const catatan = [];
  const bungkus = async (config) => {
    if (config.method !== 'get') {
      catatan.push({
        method: config.method,
        url: config.url,
        badan: config.data ? JSON.parse(config.data) : null,
      });
    }
    return asli(config);
  };
  bungkus.db = asli.db;
  klien.defaults.adapter = bungkus;
  return { catatan, pulihkan: () => (klien.defaults.adapter = asli) };
};

const db = () => klien.defaults.adapter.db();
const cari = (router) => Object.fromEntries(new URLSearchParams(router.state.location.search));
const dialog = () => screen.getByRole('dialog', { name: 'Tambah kantor pos' });
const isian = () =>
  within(dialog()).getByRole('textbox', { name: 'Place ID atau tautan Google Maps' });

const buka = async (alamat = ALAMAT) => {
  await masukAdminUji('admin');
  const router = tampilkanRute(RUTE, alamat);
  await screen.findByRole('table', { name: 'Kantor pos dan target' }, LAZY);
  return router;
};

// Memajukan run tiruan sampai selesai (durasi 15 detik), lalu muat ulang query pekerjaan
const selesaikanRun = async (id) => {
  const job = db().pekerjaan.find((x) => x.id === id);
  job.mulai = new Date(Date.now() - 20_000).toISOString();
  await act(() => queryClient.refetchQueries({ queryKey: ['admin', 'pekerjaan'] }));
};

const jalankan = async (user, router, teks = PLACE_ID_BARU) => {
  await user.click(screen.getByRole('button', { name: '+ Tambah kantor pos' }));
  await screen.findByRole('dialog', { name: 'Tambah kantor pos' });
  await user.type(isian(), teks);
  const tombol = within(dialog()).getByRole('button', { name: 'Jalankan run Apify' });
  fireEvent.click(tombol);
  fireEvent.click(tombol);
  await waitFor(() => expect(Number(cari(router).tambah)).toBeGreaterThan(0));
  return Number(cari(router).tambah);
};

describe('Tambah kantor pos', () => {
  it('format salah, tautan tanpa Place ID, dan Place ID yang sudah jadi target ditolak tanpa request', async () => {
    const user = userEvent.setup();
    const router = await buka();
    const ada = db().target[0].place_id;
    const rekam = catatTulis();
    try {
      await user.click(screen.getByRole('button', { name: '+ Tambah kantor pos' }));
      await screen.findByRole('dialog', { name: 'Tambah kantor pos' });
      expect(cari(router)).toEqual({ tambah: 'baru' });
      const kirim = () =>
        user.click(within(dialog()).getByRole('button', { name: 'Jalankan run Apify' }));

      await user.type(isian(), 'ChIJpendek');
      await kirim();
      expect(isian()).toHaveAccessibleDescription(
        'Place ID harus 27 karakter berawalan ChIJ atau GhIJ.',
      );
      await user.clear(isian());
      await user.type(isian(), 'https://www.google.com/maps/place/Kantor+Pos/@-7.0,110.4,17z');
      expect(isian()).toHaveAccessibleDescription(
        'Tautan ini tidak memuat Place ID. Salin Place ID-nya langsung.',
      );
      await user.clear(isian());
      await user.type(isian(), ada);
      expect(isian()).toHaveAccessibleDescription('Place ID ini sudah ada di daftar target.');
      expect(rekam.catatan).toEqual([]);

      const tautan = `https://www.google.com/maps/search/?api=1&query=Kantor+Pos&query_place_id=${PLACE_ID_BARU}`;
      await user.clear(isian());
      await user.type(isian(), tautan);
      expect(within(dialog()).getByText(/✓ Format benar/)).toBeInTheDocument();
      await kirim();
      await waitFor(() => expect(rekam.catatan).toHaveLength(1));
      expect(rekam.catatan[0]).toMatchObject({
        method: 'post',
        url: '/admin/tambah-kantor',
        badan: { tautan },
      });
    } finally {
      rekam.pulihkan();
    }
  });

  it('satu run walau klik ganda; pratinjau bisa dibuka ulang; simpan sekali dengan kecamatan pilihan', async () => {
    const user = userEvent.setup();
    const router = await buka();
    const jumlahAwal = db().kantor.length;
    const rekam = catatTulis();
    let id;
    try {
      id = await jalankan(user, router);
      expect(rekam.catatan.filter((c) => c.url === '/admin/tambah-kantor')).toHaveLength(1);
      expect(await within(dialog()).findByText('Lama berjalan')).toBeInTheDocument();
      expect(document.querySelector('[aria-current="step"]')).toHaveTextContent('Run Apify');

      await selesaikanRun(id);
      await within(dialog()).findByText('Kantor Pos Contoh Baru');
      expect(document.querySelector('[aria-current="step"]')).toHaveTextContent('Pratinjau');

      // tutup, lalu buka ulang dari pita
      await user.click(within(dialog()).getByRole('button', { name: 'Tutup' }));
      await waitFor(() => expect(cari(router)).toEqual({}));
      await user.click(await screen.findByRole('button', { name: 'Buka pratinjau' }));
      await waitFor(() => expect(Number(cari(router).tambah)).toBe(id));
      const ulang = await screen.findByRole('dialog', { name: 'Tambah kantor pos' });
      await within(ulang).findByText('Kantor Pos Contoh Baru');

      await user.selectOptions(
        within(dialog()).getByRole('combobox', { name: 'Kecamatan' }),
        'Tugu',
      );
      const simpan = within(dialog()).getByRole('button', { name: 'Simpan sebagai kantor pos' });
      fireEvent.click(simpan);
      fireEvent.click(simpan);
      await within(dialog()).findByRole('button', { name: 'Buka Update Analisis' });
    } finally {
      rekam.pulihkan();
    }
    const simpanan = rekam.catatan.filter((c) => c.url === `/admin/tambah-kantor/${id}/simpan`);
    expect(simpanan).toHaveLength(1);
    const tugu = KECAMATAN.find((k) => k.nama === 'Tugu').id;
    expect(simpanan[0].badan).toEqual({ kecamatan_id: tugu });
    expect(db().kantor.at(-1).kecamatan_id).toBe(tugu);
    expect(db().kantor).toHaveLength(jumlahAwal + 1);
    expect(db().target.find((t) => t.place_id === PLACE_ID_BARU)).toMatchObject({ aktif: true });
    expect(screen.queryByRole('button', { name: 'Buka pratinjau' })).toBeNull();
  });

  it('Batalkan di pratinjau: run tercatat dibatalkan dan pita hilang', async () => {
    const user = userEvent.setup();
    const router = await buka();
    const id = await jalankan(user, router);
    await selesaikanRun(id);
    await within(dialog()).findByText('Kantor Pos Contoh Baru');
    await user.click(within(dialog()).getByRole('button', { name: 'Batalkan' }));
    await waitFor(() => expect(cari(router)).toEqual({}));
    expect(db().pekerjaan.find((x) => x.id === id).status).toBe('dibatalkan');
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Buka pratinjau' })).toBeNull(),
    );
    expect(db().target.some((t) => t.place_id === PLACE_ID_BARU)).toBe(false);
  });
});

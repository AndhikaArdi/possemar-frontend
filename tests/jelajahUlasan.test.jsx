import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.10: kriteria "selesai bila" (semua filter di URL; sembunyikan/munculkan memperbarui
// daftar; klik ganda tidak mengirim dua kali) dan aturan peran. Tampilan dicek lewat tangkapan
// layar.

vi.mock('sweetalert2', () => ({ default: { fire: async () => ({ isConfirmed: true }) } }));

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const ALAMAT = '/dashboard-admin/ulasan';

beforeAll(() => muatHalamanAdmin(), 60_000);

// Catat permintaan /admin/ulasan… lewat adapter tiruan (pola ringkasan.test.jsx)
const catatPermintaan = () => {
  const asli = klien.defaults.adapter;
  const catatan = [];
  const bungkus = async (config) => {
    if (config.url.startsWith('/admin/ulasan')) {
      catatan.push({ method: config.method, url: config.url, params: config.params ?? {} });
    }
    return asli(config);
  };
  bungkus.db = asli.db;
  klien.defaults.adapter = bungkus;
  return { catatan, pulihkan: () => (klien.defaults.adapter = asli) };
};

const cari = (router) => Object.fromEntries(new URLSearchParams(router.state.location.search));
const daftar = () => screen.getByRole('region', { name: 'Daftar ulasan' });
const barisUlasan = () => within(daftar()).queryAllByRole('button', { pressed: false });

const buka = async (peran, alamat = ALAMAT) => {
  await masukAdminUji(peran);
  const router = tampilkanRute(RUTE, alamat);
  await screen.findByRole('region', { name: 'Daftar ulasan' }, LAZY);
  return router;
};

describe('Jelajah Ulasan', () => {
  it('semua filter dibaca dari URL, dikirim ke A-40, dan ditulis kembali; Hapus semua', async () => {
    const user = userEvent.setup();
    const rekam = catatPermintaan();
    try {
      const router = await buka(
        'pemantau',
        `${ALAMAT}?periode=semua&aspek=fasilitas_parkir&sentimen=negative&kecamatan=8&bintang=1,2,9&tampil=hilang&analisis=selesai&dari=2026-01-01&pekerjaan=7&urut=terlama`,
      );
      const daftarGet = rekam.catatan.filter((c) => c.url === '/admin/ulasan');
      expect(daftarGet.at(-1).params).toMatchObject({
        periode: 'semua',
        aspek: 'fasilitas_parkir',
        sentimen: 'negative',
        kecamatan: '8',
        bintang: '1,2',
        tampil: 'hilang',
        analisis: 'selesai',
        dari: '2026-01-01',
        pekerjaan: 7,
        urut: 'terlama',
      });
      expect(screen.getByRole('combobox', { name: 'Aspek' })).toHaveValue('fasilitas_parkir');
      expect(screen.getByRole('combobox', { name: 'Status' })).toHaveValue('hilang');
      expect(screen.getByRole('button', { name: '2★ bintang' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      expect(screen.getByRole('button', { name: 'Hapus filter Run #7' })).toBeInTheDocument();

      // Tunggu URL setelah tiap klik: pembaruan URL beruntun memakai params render terakhir (6.13.1)
      await user.selectOptions(screen.getByRole('combobox', { name: 'Sentimen' }), 'Positif');
      await waitFor(() => expect(cari(router).sentimen).toBe('positive'));
      await user.click(screen.getByRole('button', { name: '5★ bintang' }));
      await waitFor(() => expect(cari(router).bintang).toBe('1,2,5'));
      await user.click(screen.getByRole('button', { name: 'Hapus filter 1★' }));
      await waitFor(() =>
        expect(cari(router)).toMatchObject({
          sentimen: 'positive',
          bintang: '2,5',
          pekerjaan: '7',
        }),
      );

      await user.click(screen.getByRole('button', { name: 'Hapus semua' }));
      await waitFor(() => expect(cari(router)).toEqual({ periode: 'semua', urut: 'terlama' }));
    } finally {
      rekam.pulihkan();
    }
  });

  it('kata kunci dikirim setelah jeda dan masuk URL', async () => {
    const user = userEvent.setup();
    const router = await buka('pemantau');
    await user.type(screen.getByRole('searchbox', { name: 'Kata kunci' }), 'parkir');
    await waitFor(() => expect(cari(router).q).toBe('parkir'));
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Hapus filter Kata kunci: "parkir"' }),
      ).toBeInTheDocument(),
    );
  });

  it('Admin: sembunyikan wajib beralasan, klik ganda hanya satu kiriman, daftar diperbarui', async () => {
    const user = userEvent.setup();
    const router = await buka('admin');
    const pertama = barisUlasan()[0];
    const nama = pertama.textContent;
    await user.click(pertama);
    await waitFor(() => expect(cari(router).buka).toBeDefined());
    const id = Number(cari(router).buka);
    await user.click(await screen.findByRole('button', { name: 'Sembunyikan ulasan' }, LAZY));
    const dialog = screen.getByRole('dialog', { name: 'Sembunyikan ulasan ini?' });
    const rekam = catatPermintaan();

    await user.click(within(dialog).getByRole('button', { name: 'Sembunyikan' }));
    expect(within(dialog).getByText('Pilih alasan.')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('radio', { name: 'Lainnya' }));
    await user.click(within(dialog).getByRole('button', { name: 'Sembunyikan' }));
    expect(within(dialog).getByText('Wajib diisi.')).toBeInTheDocument();

    // Alasan kosong dan "Lainnya" tanpa keterangan ditolak di browser, tanpa request
    expect(rekam.catatan.filter((c) => c.method === 'post')).toEqual([]);

    await user.click(within(dialog).getByRole('radio', { name: 'Spam atau promosi' }));
    try {
      // Dua klik dalam satu giliran (lebih cepat dari jawaban server)
      const tombol = within(dialog).getByRole('button', { name: 'Sembunyikan' });
      fireEvent.click(tombol);
      fireEvent.click(tombol);
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
      const kirim = rekam.catatan.filter((c) => c.method === 'post');
      expect(kirim).toEqual([expect.objectContaining({ url: `/admin/ulasan/${id}/sembunyikan` })]);
    } finally {
      rekam.pulihkan();
    }
    expect(await screen.findByText('Disembunyikan oleh admin')).toBeInTheDocument();
    await waitFor(() => expect(barisUlasan().some((b) => b.textContent === nama)).toBe(false));
  });

  it('Admin: munculkan kembali (konfirmasi), klik ganda hanya satu kiriman, hilang dari daftar disembunyikan', async () => {
    const db = klien.defaults.adapter.db();
    const tersembunyi = db.ulasan.find((u) => u.disembunyikan_admin_pada && !u.hilang_pada);
    const router = await buka(
      'admin',
      `${ALAMAT}?periode=semua&tampil=disembunyikan&buka=${tersembunyi.id}`,
    );
    expect(within(daftar()).getByRole('button', { pressed: true })).toBeInTheDocument();
    const rekam = catatPermintaan();
    try {
      const tombol = await screen.findByRole('button', { name: 'Munculkan kembali' }, LAZY);
      fireEvent.click(tombol);
      fireEvent.click(tombol);
      await waitFor(() =>
        expect(within(daftar()).queryByRole('button', { pressed: true })).toBeNull(),
      );
      expect(rekam.catatan.filter((c) => c.method === 'post')).toEqual([
        expect.objectContaining({ url: `/admin/ulasan/${tersembunyi.id}/munculkan` }),
      ]);
    } finally {
      rekam.pulihkan();
    }
    expect(await screen.findByRole('button', { name: 'Sembunyikan ulasan' })).toBeInTheDocument();
    expect(cari(router).buka).toBe(String(tersembunyi.id));
  });

  it('Pemantau: panel tanpa tombol sembunyikan/munculkan dan tanpa jumlah laporan', async () => {
    const user = userEvent.setup();
    await buka('pemantau');
    await user.click(barisUlasan()[0]);
    expect(await screen.findByText('Hasil model (hanya baca)', {}, LAZY)).toBeInTheDocument();
    expect(screen.getByText('Ditandai membantu')).toBeInTheDocument();
    expect(screen.queryByText('Dilaporkan')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Sembunyikan ulasan' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Munculkan kembali' })).toBeNull();
  });
});

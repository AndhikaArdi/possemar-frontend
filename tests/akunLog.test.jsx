import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import queryClient from '@apis/queryClient';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.17: kriteria "selesai bila" (kata sandi sementara tampil sekali; superuser tidak bisa
// menurunkan perannya sendiri; Log memuat lebih lama dengan kursor) dan logika penting: aturan
// peran di tabel, validasi tanpa request, filter log. Tampilan dicek lewat tangkapan layar.

vi.mock('sweetalert2', () => ({ default: { fire: async () => ({ isConfirmed: true }) } }));

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const SANDI_BARU = 'Xy7k-Pq3m-Rt8w'; // kata sandi sementara karangan MSW (A-08)

beforeAll(() => muatHalamanAdmin(), 60_000);

const catat = () => {
  const asli = klien.defaults.adapter;
  const catatan = [];
  const bungkus = async (config) => {
    catatan.push({
      method: config.method,
      url: config.url,
      params: { ...config.params },
      badan: config.data ? JSON.parse(config.data) : null,
    });
    return asli(config);
  };
  bungkus.db = asli.db;
  klien.defaults.adapter = bungkus;
  return { catatan, pulihkan: () => (klien.defaults.adapter = asli) };
};

const tabel = () => screen.getByRole('table', { name: 'Akun admin' });
const baris = (nama) =>
  within(tabel())
    .getAllByRole('row')
    .find((r) => within(r).queryByText(nama, { selector: 'strong' }));

const bukaAkun = async () => {
  await masukAdminUji('superuser');
  tampilkanRute(RUTE, '/dashboard-admin/akun');
  await screen.findByRole('table', { name: 'Akun admin' }, LAZY);
};

describe('Akun Admin', () => {
  it('baris akun sendiri tanpa ubah peran/status; akun lain bisa diubah peran dan dinonaktifkan', async () => {
    const user = userEvent.setup();
    await bukaAkun();
    const sendiri = baris('Super Contoh');
    expect(within(sendiri).getByText('Akun Anda')).toBeInTheDocument();
    expect(within(sendiri).queryByRole('combobox')).toBeNull();
    expect(
      within(sendiri).queryByRole('button', { name: /Nonaktifkan|Atur ulang|Ubah email/ }),
    ).toBeNull();
    expect(
      within(sendiri).getByText(/Peran dan status akun sendiri tidak bisa diubah/),
    ).toBeInTheDocument();

    const rekam = catat();
    try {
      await user.selectOptions(
        within(baris('Rina Contoh')).getByRole('combobox', { name: 'Ubah peran Rina Contoh' }),
        'pemantau',
      );
      await waitFor(() =>
        expect(
          within(baris('Rina Contoh')).getByRole('combobox', { name: 'Ubah peran Rina Contoh' }),
        ).toHaveValue('pemantau'),
      );
      await user.click(screen.getByRole('button', { name: 'Nonaktifkan Pemantau Contoh' }));
      await waitFor(() =>
        expect(within(baris('Pemantau Contoh')).getByText('Nonaktif')).toBeInTheDocument(),
      );
    } finally {
      rekam.pulihkan();
    }
    const tulis = rekam.catatan.filter((c) => c.method !== 'get');
    expect(tulis.map((c) => [c.url, c.badan])).toEqual([
      ['/admin/akun/3', { peran: 'pemantau' }],
      ['/admin/akun/4', { aktif: false }],
    ]);
  });

  it('kata sandi sementara tampil sekali: hanya di dialog, hilang setelah ditutup, tidak di cache', async () => {
    const user = userEvent.setup();
    await bukaAkun();
    await user.click(screen.getByRole('button', { name: '+ Tambah akun' }));
    let d = await screen.findByRole('dialog', { name: 'Tambah akun admin' });
    const rekam = catat();
    try {
      await user.click(within(d).getByRole('button', { name: 'Buat akun' }));
      expect(within(d).getByRole('textbox', { name: 'Nama' })).toHaveAccessibleDescription(
        'Wajib diisi.',
      );
      expect(rekam.catatan.filter((c) => c.method === 'post')).toEqual([]);
      await user.type(within(d).getByRole('textbox', { name: 'Nama' }), 'Wawan Contoh');
      await user.type(within(d).getByRole('textbox', { name: /Email/ }), 'wawan@example.com');
      await user.click(within(d).getByRole('radio', { name: /Pemantau/ }));
      const buat = within(d).getByRole('button', { name: 'Buat akun' });
      fireEvent.click(buat);
      fireEvent.click(buat);
      d = await screen.findByRole('dialog', { name: 'Kata sandi sementara untuk Wawan Contoh' });
    } finally {
      rekam.pulihkan();
    }
    expect(rekam.catatan.filter((c) => c.method === 'post')).toHaveLength(1);
    expect(within(d).getByLabelText('Kata sandi sementara')).toHaveTextContent(SANDI_BARU);
    // tombol "Tutup" di kaki dialog (✕ di pojok juga bernama Tutup dan dijaga sama)
    const tutup = within(d)
      .getAllByRole('button', { name: 'Tutup' })
      .find((b) => !b.hasAttribute('aria-label'));
    expect(tutup).toBeDisabled();
    fireEvent.keyDown(d, { key: 'Escape' });
    expect(screen.getByRole('dialog', { name: /Kata sandi sementara/ })).toBeInTheDocument();
    await user.click(within(d).getByRole('checkbox', { name: 'Sudah saya catat' }));
    await user.click(tutup);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    expect(document.body.textContent).not.toContain(SANDI_BARU);
    const cache = JSON.stringify(
      queryClient
        .getMutationCache()
        .getAll()
        .map((m) => m.state.data ?? null),
    );
    expect(cache).not.toContain(SANDI_BARU);
    expect(
      JSON.stringify(
        queryClient
          .getQueryCache()
          .getAll()
          .map((q) => q.state.data),
      ),
    ).not.toContain(SANDI_BARU);
    await waitFor(() =>
      expect(
        within(baris('Wawan Contoh')).getByText('belum ganti sandi sementara'),
      ).toBeInTheDocument(),
    );
  });
});

describe('Log Aktivitas', () => {
  it('50 baris pertama, "Muat yang lebih lama" dengan kursor; filter kelompok aksi dan tanggal', async () => {
    const user = userEvent.setup();
    await masukAdminUji('superuser');
    const rekam = catat();
    try {
      tampilkanRute(RUTE, '/dashboard-admin/log');
      const daftar = await screen.findByRole('list', { name: 'Log aktivitas' }, LAZY);
      await waitFor(() => expect(within(daftar).getAllByRole('listitem')).toHaveLength(50));
      await user.click(screen.getByRole('button', { name: 'Muat yang lebih lama' }));
      await waitFor(() =>
        expect(within(daftar).getAllByRole('listitem').length).toBeGreaterThan(50),
      );
      const permintaan = rekam.catatan.filter((c) => c.url === '/admin/log');
      expect(permintaan[0].params.sebelum).toBeUndefined();
      expect(permintaan.at(-1).params.sebelum).toBeTruthy();

      const pertama = within(daftar).getAllByRole('button')[0];
      await user.click(pertama);
      expect(pertama).toHaveAttribute('aria-expanded', 'true');
      expect(document.getElementById(pertama.getAttribute('aria-controls'))).toBeInTheDocument();

      await user.selectOptions(screen.getByRole('combobox', { name: 'Aksi' }), 'akun');
      await waitFor(() =>
        expect(rekam.catatan.at(-1).params.aksi).toBe(
          'buat_admin,ubah_peran,nonaktifkan_admin,aktifkan_admin,atur_ulang_sandi',
        ),
      );
      const tersaring = () => screen.getByRole('list', { name: 'Log aktivitas' });
      await waitFor(() => expect(within(tersaring()).getAllByRole('listitem')).toHaveLength(1));
      expect(within(tersaring()).getByText('atur_ulang_sandi')).toBeInTheDocument();

      fireEvent.change(screen.getByLabelText('Dari'), { target: { value: '2026-12-10' } });
      await waitFor(() => expect(rekam.catatan.at(-1).params.dari).toBe('2026-12-10'));
      const jumlah = rekam.catatan.length;
      fireEvent.change(screen.getByLabelText('Sampai'), { target: { value: '2026-12-01' } });
      expect(
        await screen.findByText('Tanggal Sampai harus sama dengan atau setelah Dari.'),
      ).toBeInTheDocument();
      expect(rekam.catatan.slice(jumlah).filter((c) => c.url === '/admin/log')).toEqual([]);
    } finally {
      rekam.pulihkan();
    }
  });
});

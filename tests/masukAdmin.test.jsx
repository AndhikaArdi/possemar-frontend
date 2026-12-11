import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as apiAkunAdmin from '@apis/admin/akun';
import klien from '@apis/client';
import { AKUN_ADMIN_CONTOH } from '@apis/mock/dbAdmin';
import { beritahu } from '@helpers/notifikasi';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { useSesiAdminStore } from '@stores/sesiAdmin';
import { useSesiUserStore } from '@stores/sesiUser';
import { masukAdminUji, masukUserUji, tampilkanRute } from './bantuUji';

const konfirmasiSwal = vi.fn(async () => ({ isConfirmed: true }));
vi.mock('sweetalert2', () => ({ default: { fire: (...a) => konfirmasiSwal(...a) } }));

afterEach(() => {
  konfirmasiSwal.mockClear();
  vi.restoreAllMocks();
});

const LAZY = { timeout: 10_000 };
const LAMA = { timeout: 20_000 };
const RUTE = [...ruteUser, ruteAdmin];
const TEKS_GALAT = 'Email atau kata sandi salah.';

const db = () => klien.defaults.adapter.db();
const akun = (peran, email) =>
  AKUN_ADMIN_CONTOH.find((a) => (email ? a.email === email : a.peran === peran));
const alamat = (router) => `${router.state.location.pathname}${router.state.location.search}`;

const bukaMasuk = async (cari = '') => {
  const router = tampilkanRute(RUTE, `/dashboard-admin/masuk${cari}`);
  await screen.findByRole('heading', { name: 'Masuk Dashboard Admin' }, LAZY);
  return router;
};

const isiDanMasuk = async (user, email, sandi) => {
  const email_ = screen.getByLabelText('Email');
  const sandi_ = screen.getByLabelText('Kata sandi');
  await user.clear(email_);
  await user.clear(sandi_);
  if (email) await user.type(email_, email);
  if (sandi) await user.type(sandi_, sandi);
  await user.click(screen.getByRole('button', { name: 'Masuk' }));
};

describe('Masuk admin', () => {
  it('menampilkan teks kanvas tanpa pendaftaran dan tanpa baris "Akses"', LAMA, async () => {
    await bukaMasuk();
    expect(screen.getByText('Gunakan akun admin yang diberikan superuser.')).toBeInTheDocument();
    expect(
      screen.getByText('Bila gagal berkali-kali, coba lagi 15 menit lagi.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Daftar/ })).not.toBeInTheDocument();
    expect(screen.queryByText(/Akses:/)).not.toBeInTheDocument();
    expect(document.documentElement.dataset.sisi).toBe('admin');
  });

  it('isian kosong dan email tidak sah ditolak di klien tanpa memanggil server', LAMA, async () => {
    const user = userEvent.setup();
    await bukaMasuk();
    await user.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(screen.getAllByText('Wajib diisi.')).toHaveLength(2);
    expect(screen.getByLabelText('Email')).toHaveFocus();
    await isiDanMasuk(user, 'bukan-email', 'apa saja');
    expect(screen.getByText('Format email belum benar.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each([
    ['email tidak terdaftar', 'tidakada@example.com', 'contohadmin1'],
    ['kata sandi salah', 'rina@example.com', 'salah-sekali'],
    ['akun nonaktif', 'nonaktif@example.com', 'contohnonaktif1'],
  ])(
    '%s → selalu "Email atau kata sandi salah."',
    async (_, email, sandi) => {
      const user = userEvent.setup();
      await bukaMasuk();
      await isiDanMasuk(user, email, sandi);
      expect(await screen.findByRole('alert')).toHaveTextContent(TEKS_GALAT);
      expect(screen.getByLabelText('Kata sandi')).toHaveAttribute('aria-invalid', 'true');
    },
    LAMA.timeout,
  );

  it('akun terkunci setelah 5 kali gagal: teks tetap sama', LAMA, async () => {
    const user = userEvent.setup();
    const rina = akun('admin');
    for (let i = 0; i < 5; i += 1) {
      await expect(
        apiAkunAdmin.masuk({ email: rina.email, kata_sandi: 'salah-sekali' }),
      ).rejects.toMatchObject({ kode: 'KREDENSIAL_SALAH' });
    }
    await bukaMasuk();
    expect(db().admin.find((a) => a.email === rina.email).dikunci_sampai).not.toBeNull();
    await isiDanMasuk(user, rina.email, rina.kataSandi);
    expect(await screen.findByRole('alert')).toHaveTextContent(TEKS_GALAT);
    expect(useSesiAdminStore.getState().status).not.toBe('login');
  });

  it('429 → teks terlalu banyak percobaan', LAMA, async () => {
    const user = userEvent.setup();
    await bukaMasuk();
    db().terlaluSering = true;
    await isiDanMasuk(user, akun('admin').email, akun('admin').kataSandi);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Terlalu banyak percobaan. Coba lagi dalam 15 menit.',
    );
  });

  it('berhasil → kembali ke ?kembali= (halaman admin yang tadi diminta)', LAMA, async () => {
    const user = userEvent.setup();
    const router = await bukaMasuk(
      `?kembali=${encodeURIComponent('/dashboard-admin/wilayah?periode=30h')}`,
    );
    await isiDanMasuk(user, akun('admin').email, akun('admin').kataSandi);
    await waitFor(() => expect(alamat(router)).toBe('/dashboard-admin/wilayah?periode=30h'));
    expect(useSesiAdminStore.getState().status).toBe('login');
  });

  it('?kembali= di luar Dashboard Admin diabaikan → Ringkasan', LAMA, async () => {
    const user = userEvent.setup();
    const router = await bukaMasuk(`?kembali=${encodeURIComponent('/profil')}`);
    await isiDanMasuk(user, akun('pemantau').email, akun('pemantau').kataSandi);
    await waitFor(() => expect(alamat(router)).toBe('/dashboard-admin'));
  });
});

describe('Kata sandi sementara', () => {
  it(
    'masuk dengan kata sandi sementara → Profil saya; setelah diganti → Ringkasan',
    LAMA,
    async () => {
      const user = userEvent.setup();
      const berhasil = vi.spyOn(beritahu, 'berhasil');
      const baru = akun('admin', 'baru@example.com');
      const router = await bukaMasuk(`?kembali=${encodeURIComponent('/dashboard-admin/ulasan')}`);
      await isiDanMasuk(user, baru.email, baru.kataSandi);

      expect(
        await screen.findByText('Ganti kata sandi sementara Anda dulu.', {}, LAZY),
      ).toBeInTheDocument();
      expect(alamat(router)).toBe('/dashboard-admin/saya');
      expect(screen.queryByRole('heading', { name: 'Data akun' })).not.toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: 'Sesi' })).not.toBeInTheDocument();

      await user.type(screen.getByLabelText('Kata sandi saat ini'), baru.kataSandi);
      await user.type(screen.getByLabelText('Kata sandi baru'), 'sandibaru-aman-1');
      await user.type(screen.getByLabelText('Ulangi kata sandi baru'), 'sandibaru-aman-1');
      await user.click(screen.getByRole('button', { name: 'Ganti kata sandi' }));

      await waitFor(() => expect(alamat(router)).toBe('/dashboard-admin'));
      expect(useSesiAdminStore.getState().status).toBe('login');
      expect(berhasil).toHaveBeenCalledWith('Kata sandi diganti. Sesi di perangkat lain berakhir.');
      const nav = await screen.findByRole('navigation', { name: 'Navigasi admin' });
      expect((await within(nav).findAllByRole('link')).length).toBeGreaterThan(0);
    },
  );
});

describe('Profil saya', () => {
  const bukaProfil = async (peran = 'admin') => {
    await masukAdminUji(peran);
    const router = tampilkanRute(RUTE, '/dashboard-admin/saya');
    await screen.findByRole('heading', { name: 'Data akun' }, LAZY);
    return router;
  };

  it('menampilkan nama, email hanya baca, lencana dan keterangan peran', LAMA, async () => {
    await bukaProfil('pemantau');
    expect(screen.getByLabelText('Nama')).toHaveValue('Pemantau Contoh');
    expect(screen.getByLabelText('Email')).toHaveAttribute('readonly');
    expect(
      screen.getByText(/Melihat analisis dan mengekspor laporan\. Peran hanya bisa diubah/),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Simpan nama' })).toBeDisabled();
  });

  it(
    'ganti nama: validasi 2–50 karakter, lalu tersimpan dan sidebar ikut berubah',
    LAMA,
    async () => {
      const user = userEvent.setup();
      const berhasil = vi.spyOn(beritahu, 'berhasil');
      await bukaProfil('admin');
      const nama = screen.getByLabelText('Nama');
      await user.clear(nama);
      await user.type(nama, 'R');
      await user.click(screen.getByRole('button', { name: 'Simpan nama' }));
      expect(screen.getByText('Minimal 2 karakter.')).toBeInTheDocument();
      await user.type(nama, 'ina Baru');
      await user.click(screen.getByRole('button', { name: 'Simpan nama' }));
      await waitFor(() => expect(berhasil).toHaveBeenCalledWith('Nama disimpan.'));
      expect(useSesiAdminStore.getState().admin.nama).toBe('Rina Baru');
      const menuAkun = screen.getAllByRole('button', { name: /Rina Baru/ });
      expect(menuAkun.length).toBeGreaterThan(0);
    },
  );

  it('syarat kata sandi berubah saat mengetik; sama dengan yang lama ditolak', LAMA, async () => {
    const user = userEvent.setup();
    await bukaProfil('admin');
    const rina = akun('admin');
    const syarat = () => screen.getByText('Minimal 10 karakter').closest('li');
    expect(syarat()).toHaveTextContent('(belum)');
    await user.type(screen.getByLabelText('Kata sandi saat ini'), rina.kataSandi);
    await user.type(screen.getByLabelText('Kata sandi baru'), rina.kataSandi);
    await user.type(screen.getByLabelText('Ulangi kata sandi baru'), rina.kataSandi);
    expect(syarat()).toHaveTextContent('(terpenuhi)');
    expect(screen.getByText('Berbeda dari kata sandi saat ini').closest('li')).toHaveTextContent(
      '(belum)',
    );
    await user.click(screen.getByRole('button', { name: 'Ganti kata sandi' }));
    expect(
      screen.getByText('Kata sandi baru harus berbeda dari kata sandi saat ini.'),
    ).toBeInTheDocument();
  });

  it('kata sandi saat ini salah → galat di isian itu, sesi tetap', LAMA, async () => {
    const user = userEvent.setup();
    await bukaProfil('admin');
    await user.type(screen.getByLabelText('Kata sandi saat ini'), 'bukan-sandinya');
    await user.type(screen.getByLabelText('Kata sandi baru'), 'sandibaru-aman-1');
    await user.type(screen.getByLabelText('Ulangi kata sandi baru'), 'sandibaru-aman-1');
    await user.click(screen.getByRole('button', { name: 'Ganti kata sandi' }));
    expect(await screen.findByText('Kata sandi saat ini salah.')).toBeInTheDocument();
    expect(useSesiAdminStore.getState().status).toBe('login');
  });

  it('Keluar dari semua perangkat: konfirmasi → token dihapus → Masuk admin', LAMA, async () => {
    const user = userEvent.setup();
    const router = await bukaProfil('superuser');
    await user.click(screen.getByRole('button', { name: 'Keluar dari semua perangkat' }));
    expect(konfirmasiSwal).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Keluar dari semua perangkat?' }),
    );
    await screen.findByRole('heading', { name: 'Masuk Dashboard Admin' }, LAZY);
    expect(alamat(router)).toBe('/dashboard-admin/masuk');
    expect(window.localStorage.getItem('possemar.token.admin')).toBeNull();
    expect(db().admin.find((a) => a.id === 1).versi_token).toBe(1);
  });

  it('Batal di konfirmasi: tetap di Profil dan tetap masuk', LAMA, async () => {
    const user = userEvent.setup();
    konfirmasiSwal.mockResolvedValueOnce({ isConfirmed: false });
    const router = await bukaProfil('admin');
    await user.click(screen.getByRole('button', { name: 'Keluar dari semua perangkat' }));
    expect(alamat(router)).toBe('/dashboard-admin/saya');
    expect(window.localStorage.getItem('possemar.token.admin')).not.toBeNull();
  });
});

describe('Keluar admin', () => {
  it('keluar admin tidak mengeluarkan sesi user (token terpisah)', LAMA, async () => {
    const user = userEvent.setup();
    await masukUserUji();
    await masukAdminUji('admin');
    const tokenUser = window.localStorage.getItem('possemar.token.user');
    const router = tampilkanRute(RUTE, '/dashboard-admin');
    await screen.findByRole('heading', { name: 'Ringkasan' }, LAZY);

    await user.click(screen.getByRole('button', { name: /Rina Contoh/ }));
    await user.click(screen.getByRole('menuitem', { name: 'Keluar' }));
    await screen.findByRole('heading', { name: 'Masuk Dashboard Admin' }, LAZY);

    expect(alamat(router)).toBe('/dashboard-admin/masuk');
    expect(window.localStorage.getItem('possemar.token.admin')).toBeNull();
    expect(window.localStorage.getItem('possemar.token.user')).toBe(tokenUser);
    expect(useSesiUserStore.getState().status).toBe('login');
  });
});

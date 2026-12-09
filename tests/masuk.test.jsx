import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import TombolGoogle from '@components/TombolGoogle';
import { pesanGalatAkun } from '@helpers/galatAkun';
import { namaHalamanAsal } from '@helpers/tautan';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';
import ruteUser from '@routes/ruteUser';
import { useSesiUserStore } from '@stores/sesiUser';
import { tampilkanRute } from './bantuUji';

vi.hoisted(() => {
  window.SVGSVGElement.prototype.createSVGRect = () => ({});
});

const GEOJSON = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/data/kecamatan-semarang.geojson'), 'utf8'),
);

beforeEach(() => {
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '');
  lupakanBatasKecamatan();
  window.Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => GEOJSON }));
});

afterEach(() => {
  delete window.Element.prototype.scrollIntoView;
  delete window.google;
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  document.head.querySelectorAll('script[src*="accounts.google.com"]').forEach((s) => s.remove());
});

const db = () => klien.defaults.adapter.db();
const KE_KANTOR = '/masuk?kembali=%2Fkantor-pos%2F2';
const formMasuk = () => screen.findByRole('form', { name: 'Masuk' });
const formDaftar = () => screen.findByRole('form', { name: 'Daftar' });
const lokasi = (router) => `${router.state.location.pathname}${router.state.location.search}`;
const statusSesi = () => useSesiUserStore.getState();

describe('Helper akun', () => {
  it('namaHalamanAsal: nama halaman untuk catatan asal', () => {
    expect(namaHalamanAsal('/kantor-pos/2?tulis=1')).toBe('halaman kantor pos');
    expect(namaHalamanAsal('/profil/ulasan')).toBe('Profil');
    expect(namaHalamanAsal('/laporan-saran')).toBe('Laporan & Saran');
    expect(namaHalamanAsal('/tentang')).toBe('halaman sebelumnya');
  });

  it('pesanGalatAkun: teks dari kode, selain itu pesan server', () => {
    expect(pesanGalatAkun({ kode: 'EMAIL_TERPAKAI', pesan: 'x' })).toBe(
      'Email ini sudah dipakai akun lain. Silakan masuk, atau gunakan email lain.',
    );
    expect(pesanGalatAkun({ kode: 'TERLALU_SERING', pesan: 'x' })).toBe(
      'Terlalu banyak percobaan. Coba lagi dalam 15 menit.',
    );
    expect(pesanGalatAkun({ kode: 'GALAT_SERVER', pesan: 'Server bermasalah.' })).toBe(
      'Server bermasalah.',
    );
  });
});

describe('Halaman Masuk', () => {
  it('galat isian di klien, kredensial salah, lalu berhasil kembali ke ?kembali', async () => {
    const user = userEvent.setup();
    const router = tampilkanRute(ruteUser, KE_KANTOR);

    expect(await screen.findByRole('heading', { name: 'Masuk ke PosSemar' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Masuk' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText(/Anda kembali ke/)).toHaveTextContent(
      'Setelah masuk, Anda kembali ke halaman kantor pos untuk melanjutkan.',
    );
    expect(screen.getByRole('link', { name: 'Kembali' })).toHaveAttribute('href', '/kantor-pos/2');

    const form = await formMasuk();
    const email = within(form).getByLabelText('Email');
    const sandi = within(form).getByLabelText('Kata sandi');
    await user.click(within(form).getByRole('button', { name: 'Masuk' }));
    expect(within(form).getAllByText('Wajib diisi.')).toHaveLength(2);
    expect(email).toHaveFocus();

    await user.type(email, 'budi');
    await user.type(sandi, 'salah-sekali');
    await user.click(within(form).getByRole('button', { name: 'Masuk' }));
    expect(within(form).getByText('Format email belum benar.')).toBeInTheDocument();

    await user.clear(email);
    await user.type(email, 'budi@example.com');
    await user.click(within(form).getByRole('button', { name: 'Masuk' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email atau kata sandi salah.');
    expect(sandi).toHaveAttribute('aria-invalid', 'true');
    expect(statusSesi().status).not.toBe('login');

    await user.clear(sandi);
    await user.type(sandi, 'contoh123');
    await user.click(within(form).getByRole('button', { name: 'Masuk' }));
    await waitFor(() => expect(lokasi(router)).toBe('/kantor-pos/2'));
    expect(statusSesi()).toMatchObject({ status: 'login', pengguna: { id: 7 } });
  });

  it('tombol lihat kata sandi', async () => {
    const user = userEvent.setup();
    tampilkanRute(ruteUser, '/masuk');
    const form = await formMasuk();
    const sandi = within(form).getByLabelText('Kata sandi');
    expect(sandi).toHaveAttribute('type', 'password');
    await user.click(within(form).getByRole('button', { name: 'Tampilkan kata sandi' }));
    expect(sandi).toHaveAttribute('type', 'text');
    await user.click(within(form).getByRole('button', { name: 'Sembunyikan kata sandi' }));
    expect(sandi).toHaveAttribute('type', 'password');
  });

  it('tab Daftar dan tautan bawah berpindah tanpa kehilangan ?kembali', async () => {
    const user = userEvent.setup();
    const router = tampilkanRute(ruteUser, KE_KANTOR);
    await formMasuk();
    expect(screen.queryByText(/Anda kembali ke/)).toHaveTextContent(/^Setelah masuk/);

    await user.click(screen.getByRole('tab', { name: 'Daftar' }));
    expect(await screen.findByRole('heading', { name: 'Buat akun PosSemar' })).toBeInTheDocument();
    expect(lokasi(router)).toBe('/daftar?kembali=%2Fkantor-pos%2F2');
    expect(screen.getByText(/Anda kembali ke/)).toHaveTextContent(/^Setelah mendaftar/);
    expect(screen.getByRole('button', { name: 'Daftar dengan Google' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Masuk' }));
    expect(await screen.findByRole('heading', { name: 'Masuk ke PosSemar' })).toBeInTheDocument();
    expect(lokasi(router)).toBe(KE_KANTOR);
    expect(screen.getByRole('tab', { name: 'Masuk' })).toHaveAttribute('aria-selected', 'true');
  });

  it('tanpa ?kembali: tidak ada catatan asal, Kembali ke Beranda', async () => {
    tampilkanRute(ruteUser, '/masuk');
    await formMasuk();
    expect(screen.queryByText(/Anda kembali ke/)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kembali' })).toHaveAttribute('href', '/');
  });

  it('429 percobaan masuk: teks batas 15 menit', async () => {
    const user = userEvent.setup();
    db().terlaluSering = true;
    tampilkanRute(ruteUser, '/masuk');
    const form = await formMasuk();
    await user.type(within(form).getByLabelText('Email'), 'budi@example.com');
    await user.type(within(form).getByLabelText('Kata sandi'), 'contoh123');
    await user.click(within(form).getByRole('button', { name: 'Masuk' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Terlalu banyak percobaan. Coba lagi dalam 15 menit.',
    );
  });
});

describe('Halaman Daftar', () => {
  it('aturan isian di klien sesuai batas', async () => {
    const user = userEvent.setup();
    tampilkanRute(ruteUser, '/daftar');
    const form = await formDaftar();
    const kirim = () => user.click(within(form).getByRole('button', { name: 'Daftar' }));

    await kirim();
    expect(within(form).getAllByText('Wajib diisi.')).toHaveLength(4);
    expect(within(form).getByLabelText('Nama tampilan')).toHaveFocus();

    await user.type(within(form).getByLabelText('Nama tampilan'), 'B');
    await user.type(within(form).getByLabelText('Email'), 'baru@example.com');
    const sandi = within(form).getByLabelText('Kata sandi');
    await user.type(sandi, 'pendek');
    expect(within(form).getByText('Minimal 8 karakter')).toBeInTheDocument();
    await user.type(within(form).getByLabelText('Ulangi kata sandi'), 'lain');
    await kirim();
    expect(within(form).getByText('Minimal 2 karakter.')).toBeInTheDocument();
    expect(within(form).getByText('Minimal 8 karakter.')).toBeInTheDocument();
    expect(within(form).getByText('Kata sandi tidak sama.')).toBeInTheDocument();

    await user.clear(sandi);
    await user.type(sandi, 'BARU@example.com');
    expect(within(form).getByText('✓ Minimal 8 karakter')).toBeInTheDocument();
    await kirim();
    expect(within(form).getByText('Kata sandi tidak boleh sama dengan email.')).toBeInTheDocument();
    expect(db().pengguna.some((p) => p.email === 'baru@example.com')).toBe(false);
  });

  it('email terpakai → teks keputusan; email lain → akun baru dan masuk', async () => {
    const user = userEvent.setup();
    const router = tampilkanRute(ruteUser, '/daftar');
    const form = await formDaftar();
    const email = within(form).getByLabelText('Email');

    await user.type(within(form).getByLabelText('Nama tampilan'), 'Rina Wulandari');
    await user.type(email, 'budi@example.com');
    await user.type(within(form).getByLabelText('Kata sandi'), 'sandiRina99');
    await user.type(within(form).getByLabelText('Ulangi kata sandi'), 'sandiRina99');
    await user.click(within(form).getByRole('button', { name: 'Daftar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email ini sudah dipakai akun lain. Silakan masuk, atau gunakan email lain.',
    );
    expect(email).toHaveAttribute('aria-invalid', 'true');

    await user.clear(email);
    await user.type(email, 'rina@example.com');
    expect(email).not.toHaveAttribute('aria-invalid');
    await user.click(within(form).getByRole('button', { name: 'Daftar' }));
    await waitFor(() => expect(lokasi(router)).toBe('/'));
    expect(statusSesi()).toMatchObject({
      status: 'login',
      pengguna: { nama_tampilan: 'Rina Wulandari' },
    });
    expect(db().pengguna.find((p) => p.email === 'rina@example.com')).toBeDefined();
  });
});

describe('Masuk dengan Google', () => {
  it('tanpa Client ID saat pengembangan: akun contoh ke POST /masuk/google', async () => {
    const user = userEvent.setup();
    const router = tampilkanRute(ruteUser, KE_KANTOR);
    await formMasuk();

    await user.click(screen.getByRole('button', { name: 'Masuk dengan Google' }));
    let dialog = await screen.findByRole('dialog', { name: 'Pilih akun Google contoh' });
    await user.click(within(dialog).getByRole('button', { name: /^Budi/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Email ini sudah terdaftar dengan kata sandi. Masuk dengan kata sandi, lalu hubungkan Google dari halaman profil.',
    );
    expect(statusSesi().status).not.toBe('login');

    await user.click(screen.getByRole('button', { name: 'Masuk dengan Google' }));
    dialog = await screen.findByRole('dialog', { name: 'Pilih akun Google contoh' });
    await user.click(within(dialog).getByRole('button', { name: /^Sari/ }));
    await waitFor(() => expect(lokasi(router)).toBe('/kantor-pos/2'));
    expect(statusSesi()).toMatchObject({ status: 'login', pengguna: { id: 8 } });
  });

  it('dengan Client ID: tombol resmi Google, credential diteruskan', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'id-contoh.apps.googleusercontent.com');
    const initialize = vi.fn();
    const renderButton = vi.fn();
    window.google = { accounts: { id: { initialize, renderButton } } };
    const onToken = vi.fn();
    render(<TombolGoogle jenis="daftar" onToken={onToken} />);

    await waitFor(() => expect(renderButton).toHaveBeenCalled());
    expect(renderButton.mock.calls[0][0]).toBe(screen.getByTestId('tombol-gis'));
    expect(renderButton.mock.calls[0][1]).toMatchObject({ text: 'signup_with', locale: 'id' });
    expect(initialize.mock.calls[0][0].client_id).toBe('id-contoh.apps.googleusercontent.com');
    initialize.mock.calls[0][0].callback({ credential: 'token-google' });
    expect(onToken).toHaveBeenCalledWith('token-google');
    expect(screen.queryByRole('button', { name: 'Daftar dengan Google' })).not.toBeInTheDocument();
  });

  it('dengan Client ID, skrip Google gagal dimuat: pesan, form email tetap bisa dipakai', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'id-contoh.apps.googleusercontent.com');
    render(<TombolGoogle onToken={vi.fn()} />);
    const skrip = document.head.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    expect(skrip).not.toBeNull();
    skrip.dispatchEvent(new Event('error'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Tombol Google tidak bisa dimuat. Gunakan email, atau muat ulang halaman.',
    );
  });
});

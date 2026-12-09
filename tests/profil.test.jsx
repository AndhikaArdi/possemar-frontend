import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as apiAkun from '@apis/akun';
import klien from '@apis/client';
import { beritahu } from '@helpers/notifikasi';
import {
  areaPotong,
  batasiPosisi,
  fotoPotongan,
  posisiSetelahZoom,
  posisiTengah,
} from '@helpers/potongPersegi';
import ruteUser from '@routes/ruteUser';
import { masukUser, useSesiUserStore } from '@stores/sesiUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

vi.mock('@helpers/potongPersegi', async (asli) => {
  const modul = await asli();
  return {
    ...modul,
    fotoPotongan: vi.fn(async () => new File(['kecil'], 'foto.jpg', { type: 'image/jpeg' })),
  };
});

const konfirmasiSwal = vi.fn(async () => ({ isConfirmed: true }));
vi.mock('sweetalert2', () => ({ default: { fire: (...a) => konfirmasiSwal(...a) } }));

beforeEach(() => {
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '');
  fotoPotongan.mockClear();
  URL.createObjectURL = vi.fn(() => 'blob:foto-profil');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  delete URL.createObjectURL;
  delete URL.revokeObjectURL;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const db = () => klien.defaults.adapter.db();
const penggunaDb = (id) => db().pengguna.find((p) => p.id === id);
const masukSari = async () => {
  const isi = await apiAkun.masukGoogle({ id_token: 'contoh-sari' });
  masukUser(isi.data);
};

// Budi di MSW sudah punya foto unggahan; tes foto mulai dari inisial
const masukBudiTanpaFoto = async () => {
  penggunaDb(7).foto_versi = null;
  await masukUserUji();
};

const pilihFoto = (berkas) =>
  fireEvent.change(screen.getByTestId('pilih-foto-profil'), { target: { files: [berkas] } });
const muatGambar = (img, lebar, tinggi) => {
  Object.defineProperty(img, 'naturalWidth', { value: lebar });
  Object.defineProperty(img, 'naturalHeight', { value: tinggi });
  fireEvent.load(img);
};

describe('Potong persegi (hitungan)', () => {
  const ukuran = { lebar: 800, tinggi: 600 };

  it('mulai di tengah; sisi terpendek pas bingkai', () => {
    expect(posisiTengah(ukuran, 264)).toEqual({ x: -44, y: 0 });
    expect(areaPotong({ x: -44, y: 0 }, ukuran, 264, 1)).toEqual({ sx: 100, sy: 0, sisi: 600 });
  });

  it('geseran dibatasi agar bingkai selalu tertutup gambar', () => {
    expect(batasiPosisi({ x: 50, y: -30 }, ukuran, 264, 1)).toEqual({ x: 0, y: 0 });
    expect(batasiPosisi({ x: -500, y: 0 }, ukuran, 264, 1)).toEqual({ x: -88, y: 0 });
  });

  it('zoom menjaga titik tengah; area mengecil', () => {
    const p = posisiSetelahZoom({ x: -44, y: 0 }, ukuran, 264, 1, 2);
    expect(p.x).toBeCloseTo(-220);
    expect(p.y).toBeCloseTo(-132);
    const area = areaPotong(p, ukuran, 264, 2);
    expect(area.sisi).toBeCloseTo(300);
    expect(area.sx).toBeCloseTo(250);
    expect(area.sy).toBeCloseTo(150);
  });
});

describe('Profil', () => {
  it('nama tampilan: Simpan aktif bila berubah, validasi 2–50, tersimpan', async () => {
    const user = userEvent.setup();
    const berhasil = vi.spyOn(beritahu, 'berhasil');
    await masukBudiTanpaFoto();
    tampilkanRute(ruteUser, '/profil');

    expect(await screen.findByRole('heading', { name: 'Profil', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('budi@example.com')).toBeInTheDocument();
    expect(screen.getByText('Kata sandi')).toBeInTheDocument();
    expect(screen.getByText('Belum ada foto; inisial nama dipakai.')).toBeInTheDocument();

    const nama = screen.getByLabelText('Nama tampilan (tampil di ulasan)');
    const simpan = screen.getByRole('button', { name: 'Simpan' });
    expect(simpan).toBeDisabled();
    await user.clear(nama);
    await user.type(nama, 'B');
    await user.click(simpan);
    expect(screen.getByText('Minimal 2 karakter.')).toBeInTheDocument();

    await user.type(nama, 'udi S.');
    await user.click(simpan);
    await waitFor(() => expect(berhasil).toHaveBeenCalledWith('Nama tampilan disimpan.'));
    expect(useSesiUserStore.getState().pengguna.nama_tampilan).toBe('Budi S.');
    expect(penggunaDb(7).nama_tampilan).toBe('Budi S.');
  });

  it('foto: jenis ditolak sebelum dipotong', async () => {
    await masukBudiTanpaFoto();
    tampilkanRute(ruteUser, '/profil');
    await screen.findByText('Belum ada foto; inisial nama dipakai.');
    pilihFoto(new File(['x'], 'a.gif', { type: 'image/gif' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Foto harus JPEG, PNG, atau WebP.');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('foto: potong persegi dengan pratinjau, simpan, lalu hapus', async () => {
    const user = userEvent.setup();
    const berhasil = vi.spyOn(beritahu, 'berhasil');
    await masukBudiTanpaFoto();
    tampilkanRute(ruteUser, '/profil');
    await screen.findByText('Belum ada foto; inisial nama dipakai.');

    const asli = new File(['isi'], 'potret.png', { type: 'image/png' });
    pilihFoto(asli);
    const dialog = await screen.findByRole('dialog', { name: 'Potong foto' });
    const simpan = within(dialog).getByRole('button', { name: 'Simpan' });
    expect(simpan).toBeDisabled();

    const area = within(dialog).getByRole('group', { name: /Area potong foto/ });
    muatGambar(area.querySelector('img'), 800, 600);
    expect(simpan).toBeEnabled();
    const pratinjau = within(dialog).getByRole('group', { name: 'Pratinjau' });
    const [besar, kecil] = pratinjau.querySelectorAll('img');
    const kiri = (img) => parseFloat(img.style.left);
    expect(kiri(besar)).toBeCloseTo((-44 * 88) / 264, 3);
    expect(kiri(kecil)).toBeCloseTo((-44 * 36) / 264, 3);

    area.focus();
    await user.keyboard('{ArrowRight}');
    expect(area.querySelector('img').style.left).toBe('-56px');
    expect(kiri(besar)).toBeCloseTo((-56 * 88) / 264, 3);
    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(area.querySelector('img').style.left).toBe('-32px');

    fireEvent.change(within(dialog).getByLabelText('Perbesar'), { target: { value: '2' } });
    expect(area.querySelector('img').style.width).toBe('704px');

    await user.click(simpan);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(fotoPotongan).toHaveBeenCalledTimes(1);
    expect(fotoPotongan.mock.calls[0][0]).toBe(asli);
    expect(fotoPotongan.mock.calls[0][1].sisi).toBeCloseTo(300);
    expect(berhasil).toHaveBeenCalledWith('Foto profil disimpan.');
    expect(
      await screen.findByText('Foto unggahanmu (dipakai di navbar dan ulasan).'),
    ).toBeVisible();
    expect(useSesiUserStore.getState().pengguna.foto.jenis).toBe('unggahan');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:foto-profil');

    await user.click(screen.getByRole('button', { name: 'Hapus foto' }));
    expect(konfirmasiSwal).toHaveBeenCalled();
    expect(await screen.findByText('Belum ada foto; inisial nama dipakai.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Unggah foto' })).toBeInTheDocument();
  });

  it('foto: kuota penuh tampil di dialog', async () => {
    const user = userEvent.setup();
    await masukBudiTanpaFoto();
    db().kuotaFotoPenuh = true;
    tampilkanRute(ruteUser, '/profil');
    await screen.findByText('Belum ada foto; inisial nama dipakai.');
    pilihFoto(new File(['isi'], 'potret.jpg', { type: 'image/jpeg' }));
    const dialog = await screen.findByRole('dialog', { name: 'Potong foto' });
    muatGambar(
      within(dialog)
        .getByRole('group', { name: /Area potong/ })
        .querySelector('img'),
      400,
      400,
    );
    await user.click(within(dialog).getByRole('button', { name: 'Simpan' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Unggah foto sedang dinonaktifkan sementara.',
    );
  });

  it('akun Google: foto dari Google dan cara masuk Google', async () => {
    await masukSari();
    tampilkanRute(ruteUser, '/profil');
    expect(
      await screen.findByText('Foto dari akun Google. Unggah foto sendiri untuk menggantinya.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Foto profil' })).toHaveAttribute(
      'src',
      expect.stringContaining('/foto-profil/8?v=google'),
    );
    expect(screen.getByText('Google')).toBeInTheDocument();
  });
});

describe('Akun & keamanan', () => {
  it('ubah kata sandi: validasi, sandi lama salah, lalu token baru', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const tokenLama = window.localStorage.getItem('possemar.token.user');
    tampilkanRute(ruteUser, '/profil/akun');

    await user.click(await screen.findByRole('button', { name: 'Ubah' }));
    const form = screen.getByRole('form', { name: 'Ubah kata sandi' });
    await user.click(within(form).getByRole('button', { name: 'Simpan kata sandi' }));
    expect(within(form).getAllByText('Wajib diisi.')).toHaveLength(3);
    expect(within(form).getByLabelText('Kata sandi lama')).toHaveFocus();

    await user.type(within(form).getByLabelText('Kata sandi lama'), 'salah-sekali');
    await user.type(within(form).getByLabelText('Kata sandi baru'), 'sandiBaru123');
    await user.type(within(form).getByLabelText('Ulangi kata sandi baru'), 'sandiBaru123');
    await user.click(within(form).getByRole('button', { name: 'Simpan kata sandi' }));
    expect(await within(form).findByText('Kata sandi lama salah.')).toBeInTheDocument();

    await user.clear(within(form).getByLabelText('Kata sandi lama'));
    await user.type(within(form).getByLabelText('Kata sandi lama'), 'contoh123');
    await user.click(within(form).getByRole('button', { name: 'Simpan kata sandi' }));
    await waitFor(() => expect(screen.queryByRole('form', { name: 'Ubah kata sandi' })).toBeNull());
    expect(penggunaDb(7).kata_sandi).toBe('sandiBaru123');
    expect(window.localStorage.getItem('possemar.token.user')).not.toBe(tokenLama);
  });

  it('hubungkan Google: akun Google milik orang lain ditolak, akun baru berhasil', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    tampilkanRute(ruteUser, '/profil/akun');

    await user.click(await screen.findByRole('button', { name: 'Hubungkan Google' }));
    let pilih = await screen.findByRole('dialog', { name: 'Pilih akun Google contoh' });
    await user.click(within(pilih).getByRole('button', { name: /^Sari/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Akun Google ini sudah dipakai akun PosSemar lain.',
    );

    await user.click(screen.getByRole('button', { name: 'Hubungkan Google' }));
    pilih = await screen.findByRole('dialog', { name: 'Pilih akun Google contoh' });
    await user.click(within(pilih).getByRole('button', { name: 'Akun Google baru' }));
    expect(
      await screen.findByText('✓ Google terhubung. Kamu bisa masuk dengan Google.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Hubungkan Google' })).not.toBeInTheDocument();
  });

  it('hapus akun kata sandi: jumlah ulasan, sandi salah, lalu terhapus', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const router = tampilkanRute(ruteUser, '/profil/akun');

    await user.click(await screen.findByRole('button', { name: 'Hapus akun…' }));
    const dialog = await screen.findByRole('dialog', { name: 'Hapus akun?' });
    expect(within(dialog).getByText('4 ulasan')).toBeInTheDocument();
    const sandi = within(dialog).getByLabelText('Ketik kata sandimu untuk konfirmasi');
    const hapus = within(dialog).getByRole('button', { name: 'Hapus akun' });

    await user.click(hapus);
    expect(within(dialog).getByText('Wajib diisi.')).toBeInTheDocument();
    await user.type(sandi, 'salah-sekali');
    await user.click(hapus);
    expect(await within(dialog).findByText('Kata sandi salah. Akun belum dihapus.')).toBeVisible();
    expect(sandi).toHaveAttribute('aria-invalid', 'true');
    expect(penggunaDb(7)).toBeDefined();

    await user.clear(sandi);
    await user.type(sandi, 'contoh123');
    await user.click(hapus);
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
    expect(useSesiUserStore.getState().status).toBe('tamu');
    expect(penggunaDb(7)).toBeUndefined();
  });

  it('hapus akun Google saja: konfirmasi lewat masuk ulang Google', async () => {
    const user = userEvent.setup();
    await masukSari();
    const router = tampilkanRute(ruteUser, '/profil/akun');

    expect(await screen.findByText('Akunmu masuk dengan Google, tanpa kata sandi.')).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Ubah' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Hapus akun…' }));
    const dialog = await screen.findByRole('dialog', { name: 'Hapus akun?' });
    expect(within(dialog).queryByLabelText('Ketik kata sandimu untuk konfirmasi')).toBeNull();

    await user.click(within(dialog).getByRole('button', { name: 'Hapus akun' }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Masuk ulang dengan Google dulu.');

    await user.click(within(dialog).getByRole('button', { name: 'Masuk ulang dengan Google' }));
    const pilih = await screen.findByRole('dialog', { name: 'Pilih akun Google contoh' });
    await user.click(within(pilih).getByRole('button', { name: /^Sari/ }));
    expect(await within(dialog).findByRole('status')).toHaveTextContent(
      'Google sudah dikonfirmasi',
    );

    await user.click(within(dialog).getByRole('button', { name: 'Hapus akun' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
    expect(penggunaDb(8)).toBeUndefined();
  });
});

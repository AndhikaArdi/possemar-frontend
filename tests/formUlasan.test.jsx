import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import { kecilkanFoto } from '@helpers/kompresGambar';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';
import ruteUser from '@routes/ruteUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

vi.hoisted(() => {
  window.SVGSVGElement.prototype.createSVGRect = () => ({});
});

vi.mock('@helpers/kompresGambar', async (asli) => {
  const modul = await asli();
  return {
    ...modul,
    kecilkanFoto: vi.fn(
      async (b) => new File(['kecil'], modul.namaJpg(b.name), { type: 'image/jpeg' }),
    ),
  };
});

const konfirmasiSwal = vi.fn(async () => ({ isConfirmed: true }));
vi.mock('sweetalert2', () => ({ default: { fire: (...a) => konfirmasiSwal(...a) } }));

const GEOJSON = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/data/kecamatan-semarang.geojson'), 'utf8'),
);
const gulir = vi.fn();

beforeEach(() => {
  lupakanBatasKecamatan();
  gulir.mockClear();
  kecilkanFoto.mockClear();
  window.Element.prototype.scrollIntoView = gulir;
  URL.createObjectURL = vi.fn(() => 'blob:contoh');
  URL.revokeObjectURL = vi.fn();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => GEOJSON }));
});

afterEach(() => {
  delete window.Element.prototype.scrollIntoView;
  delete URL.createObjectURL;
  delete URL.revokeObjectURL;
  vi.unstubAllGlobals();
});

const db = () => klien.defaults.adapter.db();
const formTulis = () => screen.findByRole('form', { name: 'Tulis ulasan' });
const pilihFoto = (form, berkas) =>
  fireEvent.change(form.querySelector('input[type="file"]'), { target: { files: berkas } });
const fotoBaru = (nama, jenis = 'image/jpeg') => new File(['isi'], nama, { type: jenis });
const ulasanBudi = (kantorId) =>
  db().ulasan.find((u) => u.pengguna_id === 7 && u.kantor_id === kantorId);

describe('Form ulasan', () => {
  it('tulis ulasan: bintang wajib, foto dikecilkan dulu, lalu tampil sebagai "Ulasanmu"', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    tampilkanRute(ruteUser, '/kantor-pos/2');
    const form = await formTulis();

    await user.click(within(form).getByRole('button', { name: 'Kirim' }));
    expect(within(form).getByText('Pilih bintang 1 sampai 5.')).toBeInTheDocument();

    await user.click(within(form).getByLabelText('4 bintang'));
    await user.type(within(form).getByLabelText('Ulasan (boleh kosong)'), 'Petugas ramah.');
    expect(within(form).getByText('14/5000 karakter')).toBeInTheDocument();

    const asli = [fotoBaru('satu.png', 'image/png'), fotoBaru('dua.jpg')];
    pilihFoto(form, asli);
    await waitFor(() => expect(within(form).getAllByRole('img')).toHaveLength(2));
    expect(kecilkanFoto).toHaveBeenCalledTimes(2);
    expect(kecilkanFoto.mock.calls[0][0]).toBe(asli[0]);
    expect(within(form).getByText('2/5 foto')).toBeInTheDocument();
    await user.click(within(form).getByRole('button', { name: 'Hapus foto 2' }));

    await user.click(within(form).getByRole('button', { name: 'Kirim' }));
    expect(await screen.findByRole('heading', { name: 'Ulasanmu' })).toBeInTheDocument();
    const baru = ulasanBudi(2);
    expect(baru).toMatchObject({ rating: 4, teks: 'Petugas ramah.' });
    expect(baru.foto).toHaveLength(1);
    expect(document.querySelectorAll(`#ulasan-${baru.id}`)).toHaveLength(1);
    expect(screen.queryByRole('form', { name: 'Tulis ulasan' })).not.toBeInTheDocument();
  });

  it('foto bukan JPEG/PNG/WebP atau lebih dari 5 ditolak sebelum dikecilkan', async () => {
    await masukUserUji();
    tampilkanRute(ruteUser, '/kantor-pos/2');
    const form = await formTulis();

    pilihFoto(form, [fotoBaru('a.gif', 'image/gif')]);
    expect(await within(form).findByText('Foto harus JPEG, PNG, atau WebP.')).toBeInTheDocument();
    pilihFoto(
      form,
      Array.from({ length: 6 }, (_, i) => fotoBaru(`${i}.jpg`)),
    );
    expect(await within(form).findByText('Maksimal 5 foto.')).toBeInTheDocument();
    expect(kecilkanFoto).not.toHaveBeenCalled();
  });

  it('teks lebih dari 5000 karakter ditolak di form', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    tampilkanRute(ruteUser, '/kantor-pos/2');
    const form = await formTulis();
    await user.click(within(form).getByLabelText('5 bintang'));
    fireEvent.change(within(form).getByLabelText('Ulasan (boleh kosong)'), {
      target: { value: 'a'.repeat(5001) },
    });
    await user.click(within(form).getByRole('button', { name: 'Kirim' }));
    expect(within(form).getByText('Maksimal 5000 karakter.')).toBeInTheDocument();
    expect(ulasanBudi(2)).toBeUndefined();
  });

  it('409: "Kamu sudah punya ulasan di sini." lalu bisa menampilkan ulasan itu', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    tampilkanRute(ruteUser, '/kantor-pos/2');
    const form = await formTulis();
    // Ulasan dikirim dari tab lain setelah halaman ini dibuka
    db().ulasan.push({ ...ulasanBudi(36), id: 99901, kantor_id: 2, foto: [], membantu: new Set() });

    await user.click(within(form).getByLabelText('3 bintang'));
    await user.click(within(form).getByRole('button', { name: 'Kirim' }));
    expect(await within(form).findByText('Kamu sudah punya ulasan di sini.')).toBeInTheDocument();
    await user.click(within(form).getByRole('button', { name: 'Tampilkan ulasanmu' }));
    expect(await screen.findByRole('heading', { name: 'Ulasanmu' })).toBeInTheDocument();
  });

  it('503 kuota foto penuh: foto dilepas, catatan tampil, ulasan tetap bisa dikirim', async () => {
    const user = userEvent.setup();
    db().kuotaFotoPenuh = true;
    await masukUserUji();
    tampilkanRute(ruteUser, '/kantor-pos/2');
    const form = await formTulis();

    await user.click(within(form).getByLabelText('5 bintang'));
    pilihFoto(form, [fotoBaru('satu.jpg')]);
    await waitFor(() => expect(within(form).getAllByRole('img')).toHaveLength(1));
    await user.click(within(form).getByRole('button', { name: 'Kirim' }));

    expect(
      await within(form).findByText(
        'Unggah foto sedang dinonaktifkan sementara. Ulasan bisa dikirim tanpa foto.',
      ),
    ).toBeInTheDocument();
    expect(within(form).queryAllByRole('img')).toHaveLength(0);
    expect(within(form).getByRole('button', { name: '+ Tambah foto (maks. 5)' })).toBeDisabled();

    await user.click(within(form).getByRole('button', { name: 'Kirim' }));
    expect(await screen.findByRole('heading', { name: 'Ulasanmu' })).toBeInTheDocument();
    expect(ulasanBudi(2).foto).toEqual([]);
  });

  it('Ulasanmu: Edit (ubah bintang, buang foto lama) lalu Hapus dengan konfirmasi', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const lama = ulasanBudi(35);
    const idFoto = lama.foto[0];
    tampilkanRute(ruteUser, '/kantor-pos/35');

    await screen.findByRole('heading', { name: 'Ulasanmu' });
    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const form = await screen.findByRole('form', { name: 'Ubah ulasanmu' });
    expect(within(form).getByLabelText('5 bintang')).toBeChecked();
    expect(within(form).getByLabelText('Ulasan (boleh kosong)')).toHaveValue(lama.teks);
    expect(within(form).getAllByRole('img')).toHaveLength(1);

    await user.click(within(form).getByRole('button', { name: 'Hapus foto 1' }));
    await user.click(within(form).getByLabelText('3 bintang'));
    await user.click(within(form).getByRole('button', { name: 'Simpan' }));
    await screen.findByRole('heading', { name: 'Ulasanmu' });
    expect(ulasanBudi(35)).toMatchObject({ rating: 3, foto: [] });
    expect(db().foto.has(idFoto)).toBe(false);

    await user.click(screen.getByRole('button', { name: 'Hapus' }));
    expect(konfirmasiSwal).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Hapus ulasan ini?' }),
    );
    expect(await formTulis()).toBeInTheDocument();
    expect(ulasanBudi(35)).toBeUndefined();
  });

  it('?tulis=1 dengan ulasan yang sudah ada: langsung mode edit; Batal kembali ke Ulasanmu', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const router = tampilkanRute(ruteUser, '/kantor-pos/35?tulis=1');
    const form = await screen.findByRole('form', { name: 'Ubah ulasanmu' });
    expect(gulir).toHaveBeenCalled();
    await user.click(within(form).getByRole('button', { name: 'Batal' }));
    expect(await screen.findByRole('heading', { name: 'Ulasanmu' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('');
  });

  it('?tulis=1 tanpa ulasan: form tulis difokus', async () => {
    await masukUserUji();
    tampilkanRute(ruteUser, '/kantor-pos/2?tulis=1');
    await formTulis();
    await waitFor(() => expect(document.getElementById('form-ulasan')).toHaveFocus());
  });

  it('tamu: ajakan masuk yang kembali ke halaman ini', async () => {
    tampilkanRute(ruteUser, '/kantor-pos/2');
    expect(await screen.findByText('Masuk untuk menulis rating dan ulasan.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Masuk / Daftar' })).toHaveAttribute(
      'href',
      '/masuk?kembali=%2Fkantor-pos%2F2',
    );
    expect(screen.queryByRole('form', { name: 'Tulis ulasan' })).not.toBeInTheDocument();
  });
});

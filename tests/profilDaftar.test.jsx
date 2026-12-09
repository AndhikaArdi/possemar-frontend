import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import { beritahu } from '@helpers/notifikasi';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';
import ruteUser from '@routes/ruteUser';
import { useSesiUserStore } from '@stores/sesiUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

vi.hoisted(() => {
  window.SVGSVGElement.prototype.createSVGRect = () => ({});
});

const GEOJSON = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/data/kecamatan-semarang.geojson'), 'utf8'),
);

const konfirmasiSwal = vi.fn(async () => ({ isConfirmed: true }));
vi.mock('sweetalert2', () => ({ default: { fire: (...a) => konfirmasiSwal(...a) } }));

beforeEach(() => {
  konfirmasiSwal.mockClear();
  lupakanBatasKecamatan();
  window.Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => GEOJSON }));
});

afterEach(() => {
  delete window.Element.prototype.scrollIntoView;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const db = () => klien.defaults.adapter.db();
const kantorUlasan = (id) => {
  const u = db().ulasan.find((x) => x.id === id);
  return db().kantor.find((k) => k.id === u.kantor_id);
};
const barisUlasan = async (id) => {
  const judul = await screen.findByRole('heading', { name: kantorUlasan(id).nama, level: 2 });
  return judul.closest('li');
};

describe('Ulasan saya', () => {
  it('daftar: tautan, cuplikan, foto, catatan disembunyikan, kantor pos tersembunyi', async () => {
    await masukUserUji();
    tampilkanRute(ruteUser, '/profil/ulasan');
    expect(await screen.findByRole('heading', { name: 'Ulasan saya', level: 1 })).toBeVisible();

    const pertama = await barisUlasan(4000);
    const k0 = kantorUlasan(4000);
    expect(within(pertama).getByRole('link', { name: k0.nama })).toHaveAttribute(
      'href',
      `/kantor-pos/${k0.id}?ulasan=4000`,
    );
    expect(within(pertama).getByRole('img', { name: 'Rating 5 dari 5' })).toBeInTheDocument();
    expect(within(pertama).getByText(/1 foto/)).toBeInTheDocument();
    expect(within(pertama).getByRole('link', { name: `Edit: ${k0.nama}` })).toHaveAttribute(
      'href',
      `/kantor-pos/${k0.id}?tulis=1`,
    );

    const disembunyikan = await barisUlasan(4002);
    expect(
      within(disembunyikan).getByText('Disembunyikan oleh admin · menunggu tinjauan'),
    ).toBeInTheDocument();
    expect(disembunyikan).toHaveTextContent('Alasan: Mengandung kata kasar atau tidak pantas');
    expect(within(disembunyikan).getByText(/tanpa foto/)).toBeInTheDocument();
    expect(within(disembunyikan).getByRole('link', { name: /^Edit/ })).toBeInTheDocument();

    const k3 = kantorUlasan(4003);
    const hilang = await barisUlasan(4003);
    expect(within(hilang).getByText('Kantor pos ini tidak tersedia lagi.')).toBeInTheDocument();
    expect(within(hilang).queryByRole('link')).not.toBeInTheDocument();
    expect(within(hilang).getByRole('button', { name: `Lihat: ${k3.nama}` })).toBeDisabled();
    expect(within(hilang).getByRole('button', { name: `Edit: ${k3.nama}` })).toBeDisabled();
    expect(within(hilang).getByRole('button', { name: `Hapus: ${k3.nama}` })).toBeEnabled();
  });

  it('Hapus: konfirmasi, baris hilang, fokus ke judul', async () => {
    const user = userEvent.setup();
    const berhasil = vi.spyOn(beritahu, 'berhasil');
    await masukUserUji();
    tampilkanRute(ruteUser, '/profil/ulasan');
    const k3 = kantorUlasan(4003);
    const baris = await barisUlasan(4003);

    await user.click(within(baris).getByRole('button', { name: `Hapus: ${k3.nama}` }));
    expect(konfirmasiSwal).toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: k3.nama, level: 2 })).not.toBeInTheDocument(),
    );
    expect(berhasil).toHaveBeenCalledWith('Ulasan dihapus.');
    expect(db().ulasan.some((u) => u.id === 4003)).toBe(false);
    expect(screen.getByRole('heading', { name: 'Ulasan saya', level: 1 })).toHaveFocus();
  });

  it('Edit membuka form di Detail Lokasi (?tulis=1)', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const router = tampilkanRute(ruteUser, '/profil/ulasan');
    const k0 = kantorUlasan(4000);
    const baris = await barisUlasan(4000);
    await user.click(within(baris).getByRole('link', { name: `Edit: ${k0.nama}` }));
    await waitFor(() =>
      expect(`${router.state.location.pathname}${router.state.location.search}`).toBe(
        `/kantor-pos/${k0.id}?tulis=1`,
      ),
    );
  });

  it('kosong: ajakan mencari kantor pos', async () => {
    await masukUserUji();
    db().ulasan = db().ulasan.filter((u) => u.pengguna_id !== 7);
    tampilkanRute(ruteUser, '/profil/ulasan');
    expect(await screen.findByText('Belum ada ulasan')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cari kantor pos' })).toHaveAttribute('href', '/cari');
  });
});

describe('Favorit', () => {
  it('grid kartu; kantor pos tersembunyi tanpa tautan dan tetap bisa dihapus', async () => {
    const user = userEvent.setup();
    const berhasil = vi.spyOn(beritahu, 'berhasil');
    await masukUserUji();
    tampilkanRute(ruteUser, '/profil/favorit');
    expect(await screen.findByRole('heading', { name: 'Favorit', level: 1 })).toBeVisible();

    const favorit = db().favorit.filter((f) => f.pengguna_id === 7);
    const kantor = favorit.map((f) => db().kantor.find((k) => k.id === f.kantor_id));
    const tersedia = kantor.find((k) => !k.disembunyikan_pada);
    const tersembunyi = kantor.find((k) => k.disembunyikan_pada);

    const kartuTersedia = (
      await screen.findByRole('heading', { name: tersedia.nama, level: 3 })
    ).closest('article');
    expect(within(kartuTersedia).getByRole('link', { name: tersedia.nama })).toHaveAttribute(
      'href',
      `/kantor-pos/${tersedia.id}`,
    );
    expect(screen.getAllByRole('article')).toHaveLength(3);

    const kartuHilang = screen
      .getByRole('heading', { name: tersembunyi.nama, level: 3 })
      .closest('article');
    expect(within(kartuHilang).getByText('Kantor pos ini tidak tersedia lagi.')).toBeVisible();
    expect(within(kartuHilang).queryByRole('link')).not.toBeInTheDocument();

    await user.click(
      within(kartuHilang).getByRole('button', { name: `Hapus dari favorit: ${tersembunyi.nama}` }),
    );
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(2));
    expect(berhasil).toHaveBeenCalledWith('Dihapus dari favorit.');
    expect(db().favorit.filter((f) => f.pengguna_id === 7)).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'Favorit', level: 1 })).toHaveFocus();
  });

  it('kosong: ajakan mencari kantor pos', async () => {
    await masukUserUji();
    db().favorit = db().favorit.filter((f) => f.pengguna_id !== 7);
    tampilkanRute(ruteUser, '/profil/favorit');
    expect(await screen.findByText('Belum ada favorit')).toBeInTheDocument();
  });
});

describe('Lokasi tersimpan', () => {
  it('tersimpan begitu dipilih, termasuk "Tidak ada"', async () => {
    const user = userEvent.setup();
    const berhasil = vi.spyOn(beritahu, 'berhasil');
    await masukUserUji();
    tampilkanRute(ruteUser, '/profil/lokasi');

    const pilih = await screen.findByLabelText('Kecamatan');
    expect(pilih).toHaveDisplayValue('Kec. Tembalang');
    expect(within(pilih).getAllByRole('option')).toHaveLength(17);

    await user.selectOptions(pilih, 'Kec. Banyumanik');
    expect(pilih).toHaveDisplayValue('Kec. Banyumanik');
    await waitFor(() => expect(berhasil).toHaveBeenCalledWith('Lokasi tersimpan diperbarui'));
    expect(useSesiUserStore.getState().pengguna.lokasi_tersimpan).toEqual({
      kecamatan_id: 1,
      nama: 'Banyumanik',
    });
    expect(db().pengguna.find((p) => p.id === 7).lokasi_kecamatan_id).toBe(1);

    await user.selectOptions(pilih, 'Tidak ada');
    await waitFor(() => expect(useSesiUserStore.getState().pengguna.lokasi_tersimpan).toBeNull());
    expect(pilih).toHaveDisplayValue('Tidak ada');
    expect(db().pengguna.find((p) => p.id === 7).lokasi_kecamatan_id).toBeNull();
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import * as publik from '@apis/publik';
import * as apiSaya from '@apis/saya';
import { cariKecamatan } from '@data/kecamatan';
import { bacaParamCari, cariKantor } from '@helpers/filterPencarian';
import { angka, desimal } from '@helpers/format';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';
import ruteUser from '@routes/ruteUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

vi.hoisted(() => {
  window.SVGSVGElement.prototype.createSVGRect = () => ({});
});

const GEOJSON = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/data/kecamatan-semarang.geojson'), 'utf8'),
);
const gulir = vi.fn();

beforeEach(() => {
  lupakanBatasKecamatan();
  gulir.mockClear();
  window.Element.prototype.scrollIntoView = gulir;
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => GEOJSON }));
});

afterEach(() => {
  delete window.Element.prototype.scrollIntoView;
  vi.unstubAllGlobals();
});

// Hasil yang diharapkan dihitung dari data tiruan yang sama dengan halaman
const harapan = async (alamat, konteks = {}) => {
  const { data } = await publik.ringkasanKantor();
  return cariKantor(data, bacaParamCari(new URLSearchParams(alamat.split('?')[1] ?? '')), konteks);
};

const daftar = () => screen.findByRole('region', { name: 'Daftar hasil' });
const barisHasil = async () => within(await daftar()).findAllByRole('article');
const pin = () => [...document.querySelectorAll('.pin-hasil')];
// Leaflet memasang ulang elemen ikon saat ikonnya berganti, jadi pin dicari menurut nomornya
const pinNomor = (n) => pin().find((p) => p.textContent === String(n));
const tungguPin = (jumlah) => waitFor(() => expect(pin()).toHaveLength(jumlah));
const filterBaris = () => screen.getAllByRole('group', { name: 'Filter' })[0];

describe('Halaman Hasil Pencarian', () => {
  it('filter dari alamat: kontrol terisi, chip, kalimat, daftar bernomor, pin, baris 1 tersorot', async () => {
    const alamat = '/cari?q=kantor&kecamatan=15&aspek=waktu_tunggu_antrean';
    const hasil = await harapan(alamat);
    tampilkanRute(ruteUser, alamat);

    const baris = await barisHasil();
    expect(baris).toHaveLength(hasil.length);
    expect(within(baris[0]).getByRole('link', { name: hasil[0].nama })).toHaveAttribute(
      'href',
      `/kantor-pos/${hasil[0].id}`,
    );
    expect(baris[0]).toHaveClass('bg-terpilih');
    expect(
      screen.getByText(
        `${hasil.length} kantor pos di Kec. Tembalang, urut skor waktu tunggu terbaik`,
      ),
    ).toBeInTheDocument();

    const filter = filterBaris();
    expect(within(filter).getByLabelText('Wilayah')).toHaveValue('15');
    expect(within(filter).getByText('Kec. Tembalang', { selector: 'span' })).toBeInTheDocument();
    expect(within(filter).getByText('Rating minimal')).toBeInTheDocument();
    expect(within(filter).getByLabelText('Aspek')).toHaveValue('waktu_tunggu_antrean');
    expect(within(filter).getByRole('radio', { name: 'Terbaik' })).toBeChecked();

    const chip = screen.getByRole('group', { name: 'Filter aktif' });
    expect(within(chip).getByRole('button', { name: 'Hapus filter Kec. Tembalang' })).toBeVisible();
    expect(
      within(chip).getByRole('button', {
        name: 'Hapus filter Waktu tunggu & antrean · Terbaik',
      }),
    ).toBeVisible();

    await tungguPin(hasil.length);
    expect(pinNomor(1)).toHaveClass('pin-hasil-sorot');
    const statistik = (await publik.statistikWilayah()).data.find((w) => w.kecamatan_id === 15);
    expect(
      screen.getByText(
        `★ ${desimal(statistik.rating_rata)} · ${angka(statistik.jumlah_ulasan)} ulasan`,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(`${hasil.length} kantor pos`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Semua wilayah' })).toBeInTheDocument();
  });

  it('mengubah filter dan menghapus chip mengganti alamat; teks cari tetap', async () => {
    const user = userEvent.setup();
    const router = tampilkanRute(ruteUser, '/cari?q=kantor&kecamatan=15');
    await barisHasil();

    await user.selectOptions(within(filterBaris()).getByLabelText('Rating minimal'), '4');
    expect(router.state.location.search).toBe('?q=kantor&kecamatan=15&rating=4');

    await user.click(screen.getByRole('button', { name: 'Hapus filter Kec. Tembalang' }));
    expect(router.state.location.search).toBe('?q=kantor&rating=4');

    await user.click(
      within(screen.getByRole('group', { name: 'Filter aktif' })).getByRole('button', {
        name: 'Hapus filter',
      }),
    );
    expect(router.state.location.search).toBe('?q=kantor');
    expect(screen.queryByRole('group', { name: 'Filter aktif' })).not.toBeInTheDocument();
  });

  it('hasil kosong: pesan + "Hapus filter" (atau "Lihat semua kantor pos" tanpa filter)', async () => {
    const user = userEvent.setup();
    const router = tampilkanRute(ruteUser, '/cari?q=tidakadayangcocok&rating=4');
    expect(await screen.findByText('Tidak ada kantor pos yang cocok')).toBeInTheDocument();
    expect(screen.getByText('0 kantor pos, urut rating tertinggi')).toBeInTheDocument();

    const daftarHasil = await daftar();
    await user.click(within(daftarHasil).getByRole('button', { name: 'Hapus filter' }));
    expect(router.state.location.search).toBe('?q=tidakadayangcocok');

    await user.click(await screen.findByRole('button', { name: 'Lihat semua kantor pos' }));
    expect(router.state.location.pathname).toBe('/cari');
    expect(router.state.location.search).toBe('');
    expect(await barisHasil()).toHaveLength((await harapan('/cari')).length);
  });

  it('sorot sinkron: arahkan kursor ke baris → pin; klik pin → baris tersorot dan digulir', async () => {
    const hasil = await harapan('/cari?kecamatan=9');
    tampilkanRute(ruteUser, '/cari?kecamatan=9');
    const baris = await barisHasil();
    await tungguPin(hasil.length);

    fireEvent.mouseEnter(baris[2]);
    expect(pinNomor(3)).toHaveClass('pin-hasil-sorot');
    expect(pinNomor(1)).not.toHaveClass('pin-hasil-sorot');
    expect(baris[2]).toHaveClass('bg-terpilih');

    fireEvent.click(screen.getByRole('button', { name: `2. ${hasil[1].nama}` }));
    await waitFor(() => expect(pinNomor(2)).toHaveClass('pin-hasil-sorot'));
    expect((await barisHasil())[1]).toHaveClass('bg-terpilih');
    expect(gulir).toHaveBeenCalled();
  });

  it('kantor pos tanpa koordinat: tetap di daftar dengan catatan, tanpa pin', async () => {
    const db = klien.defaults.adapter.db();
    const kantor = db.kantor.find((k) => k.kecamatan_id === 1);
    Object.assign(kantor, { lat: null, lng: null });
    const hasil = await harapan('/cari?kecamatan=1');
    tampilkanRute(ruteUser, '/cari?kecamatan=1');

    const baris = await barisHasil();
    const tanpaTitik = baris.find((b) => within(b).queryByText(kantor.nama));
    expect(within(tanpaTitik).getByText('Lokasinya belum ada di peta')).toBeInTheDocument();
    await tungguPin(hasil.length - 1);
    expect(
      screen.getByText('1 kantor pos belum punya titik di peta (lihat daftar)'),
    ).toBeInTheDocument();
  });

  it('tamu: urutan Terdekat di alamat diganti Rating tertinggi; tanpa tanda hati', async () => {
    const hasil = await harapan('/cari');
    tampilkanRute(ruteUser, '/cari?urutan=terdekat');
    expect(
      await screen.findByText(`${hasil.length} kantor pos, urut rating tertinggi`),
    ).toBeInTheDocument();
    expect(within(filterBaris()).getByLabelText('Urutkan (tanpa aspek)')).toHaveValue('rating');
    await tungguPin(hasil.length);
    expect(document.querySelectorAll('.pin-hati')).toHaveLength(0);
  });

  it('user login: Terdekat dari Kec. Tembalang; pin favorit diberi tanda hati', async () => {
    await masukUserUji();
    const kecamatan = (await publik.kecamatan()).data.find((k) => k.id === 15);
    const hasil = await harapan('/cari?urutan=terdekat', { asal: kecamatan });
    const favorit = (await apiSaya.favorit({ batas: 100 })).data
      .filter((f) => f.tersedia)
      .map((f) => f.id);
    tampilkanRute(ruteUser, '/cari?urutan=terdekat');

    expect(
      await screen.findByText(`${hasil.length} kantor pos, urut terdekat dari Kec. Tembalang`),
    ).toBeInTheDocument();
    const baris = await barisHasil();
    expect(within(baris[0]).getByRole('link', { name: hasil[0].nama })).toBeInTheDocument();

    await waitFor(() =>
      expect(document.querySelectorAll('.pin-hati')).toHaveLength(favorit.length),
    );
    const nomor = hasil.findIndex((k) => k.id === favorit[0]) + 1;
    expect(
      screen.getByRole('button', { name: `${nomor}. ${hasil[nomor - 1].nama} (favorit)` }),
    ).toBeInTheDocument();
  });

  it('ponsel: tombol Filter (panel bawah) dan pilihan Daftar/Peta', async () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const user = userEvent.setup();
    const router = tampilkanRute(ruteUser, '/cari?kecamatan=15');

    await barisHasil();
    expect(screen.queryByRole('region', { name: 'Peta hasil pencarian' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Filter (1)' }));
    const panel = screen.getByRole('dialog', { name: 'Filter' });
    await user.selectOptions(within(panel).getByLabelText('Rating minimal'), '3');
    expect(router.state.location.search).toBe('?kecamatan=15&rating=3');
    const sisa = await harapan('/cari?kecamatan=15&rating=3');
    await user.click(within(panel).getByRole('button', { name: `Tampilkan ${sisa.length} hasil` }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const tampilan = screen.getByRole('radiogroup', { name: 'Tampilan hasil' });
    await user.click(within(tampilan).getByRole('radio', { name: 'Peta' }));
    expect(await screen.findByRole('region', { name: 'Peta hasil pencarian' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Daftar hasil' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: sisa[0].nama })).toBeInTheDocument();
  });

  it('peta: klik kecamatan memilihnya; setelah terpilih hanya garisnya; "Semua wilayah" melepas', async () => {
    const user = userEvent.setup();
    const router = tampilkanRute(ruteUser, '/cari?rating=3');
    await barisHasil();
    await waitFor(() => expect(document.querySelectorAll('path.wilayah')).toHaveLength(16));

    fireEvent.click(document.querySelector(`path.wilayah-${cariKecamatan(15).kode}`));
    await waitFor(() => expect(router.state.location.search).toBe('?kecamatan=15&rating=3'));
    await waitFor(() => expect(document.querySelectorAll('path.wilayah')).toHaveLength(1));
    expect(document.querySelector('path.wilayah')).not.toHaveClass('leaflet-interactive');

    await user.click(screen.getByRole('button', { name: 'Semua wilayah' }));
    expect(router.state.location.search).toBe('?rating=3');
    await waitFor(() => expect(document.querySelectorAll('path.wilayah')).toHaveLength(16));
  });

  it('kotak kecamatan: "N kantor pos dari M" bila filter lain mengurangi; "Data kurang"', async () => {
    const { data } = await publik.ringkasanKantor();
    const total = data.filter((k) => k.kecamatan_id === 15).length;
    const hasil = await harapan('/cari?kecamatan=15&rating=3');
    expect(hasil.length).toBeLessThan(total);
    tampilkanRute(ruteUser, '/cari?kecamatan=15&rating=3');
    expect(await screen.findByText(`${hasil.length} kantor pos dari ${total}`)).toBeInTheDocument();

    cleanup();
    tampilkanRute(ruteUser, '/cari?kecamatan=3');
    expect(await screen.findByText('Data kurang')).toBeInTheDocument();
  });

  it('footer menempel hanya di Hasil Pencarian', async () => {
    tampilkanRute(ruteUser, '/cari');
    await barisHasil();
    expect(screen.getByRole('contentinfo')).not.toHaveClass('mt-18');

    cleanup();
    tampilkanRute(ruteUser, '/kanal/tidak-ada');
    expect(await screen.findByRole('contentinfo')).toHaveClass('mt-18');
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import * as publik from '@apis/publik';
import { cariAspek } from '@data/aspek';
import { cariKecamatanKode } from '@data/kecamatan';
import { desimal } from '@helpers/format';
import { warnaSkalaUser } from '@helpers/warnaPeta';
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

// Statistik wilayah dari data tiruan yang sama dengan halaman
const statistik = async () => (await publik.statistikWilayah()).data;

const terbanyak = (daftar) =>
  [...daftar]
    .filter((w) => w.jumlah_ulasan >= 5)
    .sort((a, b) => b.jumlah_ulasan - a.jumlah_ulasan || a.kode.localeCompare(b.kode))[0];

const bagianPeta = () => screen.findByRole('region', { name: 'Peta Wilayah' });

const panel = async () => {
  const bagian = await bagianPeta();
  return within(bagian).findByRole('complementary', { name: 'Rincian wilayah' });
};

describe('Bagian Peta Wilayah di Beranda', () => {
  it('tamu: kecamatan dengan ulasan terbanyak langsung terpilih; panel berisi angka dan tautan', async () => {
    const daftar = await statistik();
    const w = terbanyak(daftar);
    const kec = cariKecamatanKode(w.kode);
    tampilkanRute(ruteUser, '/');

    const p = await panel();
    expect(
      within(p).getByRole('heading', { level: 3, name: `Kec. ${kec.nama}` }),
    ).toBeInTheDocument();
    expect(within(p).getByLabelText('Wilayah')).toHaveValue(w.kode);
    expect(
      within(p).getByText(`${w.jumlah_kantor} kantor pos · ${w.jumlah_ulasan} ulasan`),
    ).toBeInTheDocument();
    expect(within(p).getByText(desimal(w.rating_rata))).toBeInTheDocument();
    // Label pendek di batang skor (pilihan "Warnai menurut" memakai label panjang)
    expect(within(p).getByText(cariAspek('pengiriman_kurir').labelPendek)).toBeInTheDocument();
    expect(
      within(p).getByRole('link', { name: 'Lihat kantor pos di wilayah ini' }),
    ).toHaveAttribute('href', `/cari?kecamatan=${kec.id}`);
    expect(gulir).not.toHaveBeenCalled();
  });

  it('peta: warna skala krem -> sogan menurut rating; wilayah terpilih bergaris 4 px', async () => {
    const daftar = await statistik();
    const w = terbanyak(daftar);
    const rating = daftar.map((x) => x.rating_rata).filter((r) => r !== null);
    tampilkanRute(ruteUser, '/');

    await screen.findByRole('region', { name: 'Peta kecamatan Kota Semarang' });
    const jalur = document.querySelector(`path.wilayah-${w.kode}`);
    expect(jalur).toHaveAttribute(
      'fill',
      warnaSkalaUser(w.rating_rata, Math.min(...rating), Math.max(...rating)),
    );
    expect(jalur).toHaveAttribute('stroke-width', '4');
  });

  it('?bagian=peta-wilayah&kecamatan=3: wilayah itu terpilih, "Data kurang", halaman menggulir', async () => {
    tampilkanRute(ruteUser, '/?bagian=peta-wilayah&kecamatan=3');
    const p = await panel();
    expect(
      within(p).getByRole('heading', { level: 3, name: 'Kec. Gajahmungkur' }),
    ).toBeInTheDocument();
    expect(within(p).getAllByText('Data kurang')).toHaveLength(11);
    expect(gulir).toHaveBeenCalledWith(expect.objectContaining({ block: 'start' }));
  });

  it('user login: lokasi tersimpan dipakai bila URL tidak memilih wilayah', async () => {
    await masukUserUji();
    tampilkanRute(ruteUser, '/?bagian=peta-wilayah');
    const p = await panel();
    expect(
      await within(p).findByRole('heading', { level: 3, name: 'Kec. Tembalang' }),
    ).toBeInTheDocument();
  });

  it('pilihan Wilayah dan "Warnai menurut" mengubah panel, tautan, dan legenda', async () => {
    const user = userEvent.setup();
    tampilkanRute(ruteUser, '/');
    const p = await panel();

    await user.selectOptions(within(p).getByLabelText('Wilayah'), 'smg-10');
    expect(
      within(p).getByRole('heading', { level: 3, name: 'Kec. Semarang Barat' }),
    ).toBeInTheDocument();
    expect(
      within(p).getByRole('link', { name: 'Lihat kantor pos di wilayah ini' }),
    ).toHaveAttribute('href', '/cari?kecamatan=10');

    const bagian = await bagianPeta();
    expect(within(bagian).getByText('Warna = rating umum')).toBeInTheDocument();
    await user.selectOptions(within(p).getByLabelText('Warnai menurut'), 'fasilitas_parkir');
    expect(
      within(bagian).getByText(`Warna = skor ${cariAspek('fasilitas_parkir').labelPendek}`),
    ).toBeInTheDocument();
  });

  it('galat memuat statistik: pesan + Coba lagi', async () => {
    const user = userEvent.setup();
    const asli = klien.defaults.adapter;
    let gagal = 1;
    klien.defaults.adapter = async (config) => {
      if (config.url === '/wilayah/statistik' && gagal > 0) {
        gagal -= 1;
        const respons = {
          status: 400,
          data: {
            galat: {
              kode: 'PERMINTAAN_TIDAK_VALID',
              pesan: 'Uji',
              rincian: null,
              id_permintaan: 'u',
            },
          },
          headers: {},
          config,
        };
        throw new AxiosError('400', AxiosError.ERR_BAD_REQUEST, config, {}, respons);
      }
      return asli(config);
    };
    tampilkanRute(ruteUser, '/');

    const bagian = await bagianPeta();
    const galat = await within(bagian).findByRole('alert');
    await user.click(within(galat).getByRole('button', { name: 'Coba lagi' }));
    expect(
      await within(bagian).findByRole('complementary', { name: 'Rincian wilayah' }),
    ).toBeInTheDocument();
  });
});

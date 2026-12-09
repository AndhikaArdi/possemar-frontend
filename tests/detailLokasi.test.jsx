import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import { alamatLengkap } from '@helpers/format';
import { hariIniWib, jadwalMingguan, statusBuka, teksRentangJam } from '@helpers/statusBuka';
import { tautanRute } from '@helpers/tautan';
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
const LABEL_HARI = {
  senin: 'Senin',
  selasa: 'Selasa',
  rabu: 'Rabu',
  kamis: 'Kamis',
  jumat: 'Jumat',
  sabtu: 'Sabtu',
  minggu: 'Minggu',
};
// Senin 10.00 WIB
const SENIN_PAGI = new Date('2026-11-30T03:00:00Z');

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

const db = () => klien.defaults.adapter.db();
const judul = () => screen.findByRole('heading', { level: 1 });

describe('helper Detail Lokasi', () => {
  it('alamat lengkap tanpa mengulang bagian yang sudah ada', () => {
    expect(
      alamatLengkap(
        { alamat: 'Jl. Contoh No. 7', kelurahan: null, kode_pos: '50111' },
        'Banyumanik',
      ),
    ).toBe('Jl. Contoh No. 7, Kec. Banyumanik, Kota Semarang 50111');
    expect(
      alamatLengkap(
        {
          alamat: 'Jl. Pemuda No.4, Sekayu, Kec. Semarang Tengah, Kota Semarang, Jawa Tengah 50132',
          kelurahan: 'Sekayu',
          kode_pos: '50132',
        },
        'Semarang Tengah',
      ),
    ).toBe('Jl. Pemuda No.4, Sekayu, Kec. Semarang Tengah, Kota Semarang, Jawa Tengah 50132');
    expect(
      alamatLengkap({ alamat: null, kelurahan: 'Tlogosari', kode_pos: null }, 'Pedurungan'),
    ).toBe('Kel. Tlogosari, Kec. Pedurungan, Kota Semarang');
  });

  it('jam per hari: rentang, tutup, 24 jam; hari ini; teks asli bila parse gagal', () => {
    expect(
      teksRentangJam([
        ['08:00', '11:00'],
        ['13:00', '15:00'],
      ]),
    ).toBe('08.00–11.00, 13.00–15.00');
    expect(teksRentangJam([])).toBe('Tutup');
    expect(teksRentangJam([['00:00', '24:00']])).toBe('Buka 24 jam');
    expect(hariIniWib(SENIN_PAGI)).toBe('senin');

    const jam = { senin: [['08:00', '15:00']], minggu: [] };
    const baris = jadwalMingguan(jam, null, SENIN_PAGI);
    expect(baris.map((b) => b.hari)).toEqual(Object.values(LABEL_HARI));
    expect(baris[0]).toMatchObject({ hari: 'Senin', jam: '08.00–15.00', hariIni: true });
    expect(baris[6]).toMatchObject({ hari: 'Minggu', jam: 'Tutup', hariIni: false });

    const teks = [{ hari: 'Senin', jam: 'Buka 24 jam' }];
    expect(jadwalMingguan(null, teks, SENIN_PAGI)).toEqual([
      { kunci: '0-Senin', hari: 'Senin', jam: 'Buka 24 jam', hariIni: true },
    ]);
    expect(jadwalMingguan(null, null)).toEqual([]);
  });

  it('tautan rute: hanya URL Google Maps; selain itu koordinat; tanpa keduanya null', () => {
    const url = 'https://www.google.com/maps/search/?api=1&query=kantor+pos';
    expect(tautanRute({ url_google_maps: url, lat: 1, lng: 2 })).toBe(url);
    expect(tautanRute({ url_google_maps: 'javascript:alert(1)', lat: -7, lng: 110 })).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=-7,110',
    );
    expect(tautanRute({ url_google_maps: null, lat: null, lng: null })).toBeNull();
  });
});

describe('Halaman Detail Lokasi', () => {
  it('tamu: kepala, rating umum, skor per aspek, jam, peta kecil; tanpa Favorit', async () => {
    const kantor = db().kantor.find((k) => k.id === 1);
    tampilkanRute(ruteUser, '/kantor-pos/1');

    expect(await judul()).toHaveTextContent('Kantor Pos Contoh Banyumanik 1');
    expect(
      screen.getByText('Jl. Contoh Banyumanik No. 7, Kec. Banyumanik, Kota Semarang 50111'),
    ).toBeInTheDocument();
    expect(
      screen.getByText((_, el) => el?.textContent === '★ 3,9 dari 28 ulasan'),
    ).toBeInTheDocument();
    expect(screen.getByText(statusBuka(kantor.jam_operasional).teks)).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /Kembali ke hasil pencarian/ }),
    ).not.toBeInTheDocument();

    expect(screen.queryByRole('button', { name: 'Favorit' })).not.toBeInTheDocument();
    const rute = screen.getByRole('link', { name: /^Rute di Google Maps/ });
    expect(rute).toHaveAttribute(
      'href',
      `https://www.google.com/maps/dir/?api=1&destination=${kantor.lat},${kantor.lng}`,
    );
    expect(rute).toHaveAttribute('target', '_blank');
    expect(rute).toHaveTextContent('Rute di Google Maps (membuka tab baru)');
    const laporkan = screen.getByRole('button', { name: 'Laporkan data tempat' });
    expect(laporkan).toBeDisabled();
    expect(laporkan).toHaveAccessibleDescription('Masuk untuk melaporkan data yang salah.');

    const rating = screen.getByRole('region', { name: 'Rating umum' });
    expect(within(rating).getByText('3,9')).toBeInTheDocument();
    expect(within(rating).getByText('Dari 28 ulasan tersimpan (Google + web)')).toBeInTheDocument();
    expect(within(rating).getByText('5 bintang: 10 ulasan')).toBeInTheDocument();
    expect(within(rating).getByText('1 bintang: 0 ulasan')).toBeInTheDocument();

    const aspek = screen.getByRole('region', { name: 'Skor per aspek' });
    expect(within(aspek).getAllByRole('listitem')).toHaveLength(10);
    expect(within(aspek).getAllByText('Data kurang (di bawah 5 ulasan)')).toHaveLength(5);
    expect(within(aspek).getByText('Parkir').closest('li')).toHaveTextContent('88Dibahas 8 ulasan');
    expect(within(aspek).getByRole('link', { name: 'Cara skor dihitung' })).toHaveAttribute(
      'href',
      '/cara-skor',
    );

    const jam = screen.getByRole('region', { name: 'Jam operasional' });
    const label = LABEL_HARI[hariIniWib()];
    const hariIni = within(jam).getByText(label).closest('div');
    expect(hariIni).toHaveAttribute('aria-current', 'date');
    expect(hariIni).toHaveTextContent(`${label} (hari ini)`);
    expect(within(jam).getByText('08.00–11.00, 13.00–15.00')).toBeInTheDocument();
    expect(within(jam).getByText(/^Dari Google Maps, diperbarui /)).toBeInTheDocument();

    await screen.findByRole('region', { name: 'Peta lokasi Kantor Pos Contoh Banyumanik 1' });
    await waitFor(() => expect(document.querySelectorAll('.pin-titik')).toHaveLength(1));
    expect(document.querySelector('path.wilayah-terpilih')).toBeInTheDocument();
    expect(screen.getByText('Kec. Banyumanik')).toBeInTheDocument();
  });

  it('"Tulis ulasan" menggulir ke Bagian Ulasan dan memindah fokus', async () => {
    const user = userEvent.setup();
    tampilkanRute(ruteUser, '/kantor-pos/1');
    await user.click(await screen.findByRole('button', { name: 'Tulis ulasan' }));
    expect(gulir).toHaveBeenCalled();
    expect(screen.getByRole('region', { name: 'Ulasan' })).toHaveFocus();
  });

  it('"← Kembali ke hasil pencarian" hanya bila datang dari Hasil Pencarian', async () => {
    tampilkanRute(ruteUser, {
      pathname: '/kantor-pos/1',
      state: { dariPencarian: '/cari?kecamatan=1&rating=3' },
    });
    expect(
      await screen.findByRole('link', { name: '← Kembali ke hasil pencarian' }),
    ).toHaveAttribute('href', '/cari?kecamatan=1&rating=3');
  });

  it('state kembali yang bukan Hasil Pencarian diabaikan', async () => {
    tampilkanRute(ruteUser, {
      pathname: '/kantor-pos/1',
      state: { dariPencarian: 'https://contoh.invalid/cari' },
    });
    await judul();
    expect(
      screen.queryByRole('link', { name: /Kembali ke hasil pencarian/ }),
    ).not.toBeInTheDocument();
  });

  it.each([
    ['/kantor-pos/9999', 'Kantor pos tidak ditemukan'],
    ['/kantor-pos/abc', 'Kantor pos tidak ditemukan'],
    ['/kantor-pos/22', 'Kantor pos ini tidak tersedia lagi'],
  ])('%s → "%s"', async (alamat, teks) => {
    tampilkanRute(ruteUser, alamat);
    expect(await screen.findByRole('heading', { level: 1, name: teks })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Cari kantor pos lain' })).toHaveAttribute(
      'href',
      '/cari',
    );
  });

  it('jam: teks asli dari Google bila parse gagal; tanpa data jam sama sekali', async () => {
    tampilkanRute(ruteUser, '/kantor-pos/9');
    const jam = await screen.findByRole('region', { name: 'Jam operasional' });
    const teks = db().kantor.find((k) => k.id === 9).jam_operasional_teks;
    expect(within(jam).getAllByRole('term')).toHaveLength(teks.length);
    expect(
      within(jam)
        .getAllByRole('definition')
        .map((d) => d.textContent),
    ).toEqual(teks.map((x) => x.jam));
  });

  it('tanpa data jam: "Jam operasional belum tersedia."', async () => {
    Object.assign(
      db().kantor.find((k) => k.id === 9),
      { jam_operasional_teks: null },
    );
    tampilkanRute(ruteUser, '/kantor-pos/9');
    const jam = await screen.findByRole('region', { name: 'Jam operasional' });
    expect(within(jam).getByText('Jam operasional belum tersedia.')).toBeInTheDocument();
  });

  it('user login: Favorit berubah tanpa memuat ulang halaman', async () => {
    const user = userEvent.setup();
    const pengguna = await masukUserUji();
    tampilkanRute(ruteUser, '/kantor-pos/2');
    const h1 = await judul();
    const tombol = await screen.findByRole('button', { name: 'Favorit' });
    expect(tombol).toHaveAttribute('aria-pressed', 'false');
    const difavoritkan = () =>
      db().favorit.some((f) => f.pengguna_id === pengguna.id && f.kantor_id === 2);

    await user.click(tombol);
    expect(tombol).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(tombol).not.toHaveAttribute('aria-busy'));
    expect(tombol).toHaveAttribute('aria-pressed', 'true');
    expect(difavoritkan()).toBe(true);

    await user.click(tombol);
    await waitFor(() => expect(tombol).not.toHaveAttribute('aria-busy'));
    expect(tombol).toHaveAttribute('aria-pressed', 'false');
    expect(difavoritkan()).toBe(false);
    expect(screen.getByRole('heading', { level: 1 })).toBe(h1);
  });

  it('user login: kantor yang sudah difavoritkan tampil aktif', async () => {
    await masukUserUji();
    tampilkanRute(ruteUser, '/kantor-pos/1');
    expect(await screen.findByRole('button', { name: 'Favorit' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

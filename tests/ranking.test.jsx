import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import klien from '@apis/client';
import * as publik from '@apis/publik';
import BarisLokasi from '@components/BarisLokasi';
import { cariAspek } from '@data/aspek';
import ruteUser from '@routes/ruteUser';
import { tampilkanRute } from './bantuUji';

const KODE = 'waktu_tunggu_antrean';
const ASPEK = cariAspek(KODE);

const catatPermintaan = () => {
  const asli = klien.defaults.adapter;
  const catatan = [];
  klien.defaults.adapter = (config) => {
    catatan.push(config.url);
    return asli(config);
  };
  return catatan;
};

const daftar = () => screen.findByRole('region', { name: 'Daftar ranking' });
const baris = async () => within(await daftar()).findAllByRole('listitem');

describe('Halaman Ranking Aspek', () => {
  it('aspek tidak dikenal: halaman 404 tanpa meminta data', async () => {
    const catatan = catatPermintaan();
    tampilkanRute(ruteUser, '/terbaik/aspek_lain');
    expect(
      await screen.findByRole('heading', { name: 'Halaman tidak ditemukan' }),
    ).toBeInTheDocument();
    expect(catatan.some((u) => u.startsWith('/ranking'))).toBe(false);
  });

  it('Terbaik: judul, jejak, ringkasan, 20 baris bernomor, "Muat lagi" sampai habis', async () => {
    const user = userEvent.setup();
    const { data: harapan, meta } = await publik.ranking(KODE, { urut: 'terbaik' });
    tampilkanRute(ruteUser, `/terbaik/${KODE}`);

    expect(
      await screen.findByRole('heading', { level: 1, name: ASPEK.judulTerbaik }),
    ).toBeInTheDocument();
    expect(screen.getByText(ASPEK.label)).toBeInTheDocument();
    const jejak = screen.getByRole('navigation', { name: 'Jejak halaman' });
    expect(within(jejak).getByRole('link', { name: 'Beranda' })).toHaveAttribute('href', '/');
    expect(within(jejak).getByText('Ranking aspek')).toHaveAttribute('aria-current', 'page');

    const awal = await baris();
    expect(awal).toHaveLength(harapan.length);
    expect(within(awal[0]).getByRole('link', { name: harapan[0].nama })).toHaveAttribute(
      'href',
      `/kantor-pos/${harapan[0].id}`,
    );
    expect(
      within(await daftar()).getByText(
        `${meta.jumlah_total} kantor pos · urut skor tertinggi; "Data kurang" selalu di bawah`,
      ),
    ).toBeInTheDocument();

    const bagian = await daftar();
    await user.click(within(bagian).getByRole('button', { name: 'Muat lagi' }));
    await waitFor(() =>
      expect(within(bagian).getAllByRole('listitem')).toHaveLength(meta.jumlah_total),
    );
    const akhir = within(bagian).getAllByRole('listitem').at(-1);
    expect(within(akhir).getByText('Data kurang')).toBeInTheDocument();
    expect(within(akhir).getByText(String(meta.jumlah_total))).toBeInTheDocument();
    expect(within(bagian).queryByRole('button', { name: 'Muat lagi' })).toBeNull();
  });

  it('Terburuk (klik dan panah): urutan berganti, judul tetap, alamat ikut', async () => {
    const user = userEvent.setup();
    const { data: harapan } = await publik.ranking(KODE, { urut: 'terburuk' });
    const router = tampilkanRute(ruteUser, `/terbaik/${KODE}`);
    await baris();

    const urutan = screen.getByRole('radiogroup', { name: 'Urutan' });
    await user.click(within(urutan).getByRole('radio', { name: 'Terburuk' }));
    expect(router.state.location.search).toBe('?urut=terburuk');
    expect(within(urutan).getByRole('radio', { name: 'Terburuk' })).toBeChecked();
    expect(
      await within(await daftar()).findByText(/urut skor terendah; "Data kurang" tetap di bawah/),
    ).toBeInTheDocument();
    const [pertama] = await baris();
    expect(within(pertama).getByRole('link', { name: harapan[0].nama })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: ASPEK.judulTerbaik })).toBeInTheDocument();

    within(urutan).getByRole('radio', { name: 'Terburuk' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(within(urutan).getByRole('radio', { name: 'Terbaik' })).toBeChecked();
    expect(within(urutan).getByRole('radio', { name: 'Terbaik' })).toHaveFocus();
    expect(router.state.location.search).toBe('');
  });

  it('filter kecamatan: alamat berisi ?kecamatan=, ringkasan menyebut kecamatan', async () => {
    const user = userEvent.setup();
    const { data: harapan, meta } = await publik.ranking(KODE, { kecamatan: 15 });
    const router = tampilkanRute(ruteUser, `/terbaik/${KODE}`);
    await baris();

    await user.selectOptions(screen.getByLabelText('Kecamatan'), '15');
    expect(router.state.location.search).toBe('?kecamatan=15');
    expect(
      await within(await daftar()).findByText(
        `${meta.jumlah_total} kantor pos di Kec. Tembalang · urut skor tertinggi; "Data kurang" selalu di bawah`,
      ),
    ).toBeInTheDocument();
    expect(await baris()).toHaveLength(harapan.length);
  });

  it('alamat langsung ?urut=terburuk&kecamatan=15 mengisi pengaturan', async () => {
    tampilkanRute(ruteUser, `/terbaik/${KODE}?urut=terburuk&kecamatan=15`);
    await baris();
    expect(screen.getByRole('radio', { name: 'Terburuk' })).toBeChecked();
    expect(screen.getByLabelText('Kecamatan')).toHaveValue('15');
  });

  it('nilai alamat tak dikenal: Terbaik + Semua kecamatan', async () => {
    tampilkanRute(ruteUser, `/terbaik/${KODE}?urut=acak&kecamatan=99`);
    await baris();
    expect(screen.getByRole('radio', { name: 'Terbaik' })).toBeChecked();
    expect(screen.getByLabelText('Kecamatan')).toHaveValue('');
  });

  it('kecamatan tanpa kantor pos: pesan kosong', async () => {
    const asli = klien.defaults.adapter;
    klien.defaults.adapter = async (config) => {
      if (config.url.startsWith('/ranking/')) {
        return {
          data: { data: [], meta: { berikutnya: null, batas: 20, jumlah_total: 0 } },
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
        };
      }
      return asli(config);
    };
    tampilkanRute(ruteUser, `/terbaik/${KODE}?kecamatan=15`);
    expect(await screen.findByText('Belum ada kantor pos di Kec. Tembalang')).toBeInTheDocument();
  });
});

describe('BarisLokasi', () => {
  const tampil = (kantor) =>
    render(
      <MemoryRouter>
        <BarisLokasi kantor={kantor} nomor={9} />
      </MemoryRouter>,
    );

  it('alamat + kecamatan, "Data kurang", jumlah ulasan yang membahas', () => {
    tampil({
      id: 4,
      nama: 'Kantor Pos Contoh Banyumanik 1',
      alamat: 'Jl. Contoh Raya 1',
      kecamatan_id: 1,
      foto_url: null,
      rating_rata: 4.2,
      jumlah_ulasan: 12,
      skor_aspek: { aspek: KODE, skor: null, jumlah: 3 },
    });
    expect(screen.getByText('Jl. Contoh Raya 1 · Kec. Banyumanik')).toBeInTheDocument();
    expect(screen.getByText('Data kurang')).toBeInTheDocument();
    expect(screen.getByText('dibahas 3 ulasan')).toBeInTheDocument();
    expect(screen.getByText('9')).toHaveClass('bg-teks-2');
  });

  it('tanpa alamat: kecamatan saja; skor tampil sebagai angka', () => {
    tampil({
      id: 5,
      nama: 'Kantor Pos Contoh Tembalang 1',
      kecamatan_id: 15,
      foto_url: null,
      rating_rata: null,
      jumlah_ulasan: 0,
      skor_aspek: { aspek: KODE, skor: 81, jumlah: 9 },
    });
    expect(screen.getByText('Kec. Tembalang')).toBeInTheDocument();
    expect(screen.getByText('Skor aspek 81')).toBeInTheDocument();
    expect(screen.getByText('Belum ada rating')).toBeInTheDocument();
    expect(screen.getByText('9')).toHaveClass('bg-gelap');
  });
});

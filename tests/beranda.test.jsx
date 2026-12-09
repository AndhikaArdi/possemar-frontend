import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import klien from '@apis/client';
import KartuLokasi from '@components/KartuLokasi';
import KartuUlasan from '@components/KartuUlasan';
import { ASPEK } from '@data/aspek';
import ruteUser from '@routes/ruteUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

const [PELAYANAN, ANTREAN] = ASPEK;

const kartu = (id, aspek, skor) => ({
  id,
  nama: `Kantor Pos Contoh Uji ${id}`,
  kecamatan_id: 1,
  foto_url: null,
  rating_rata: 4.5,
  jumlah_ulasan: 20,
  skor_aspek: { aspek, skor, jumlah: 10 },
});

// Membungkus adapter tiruan: ubah badan GET /beranda dan catat permintaan
const bungkusAdapter = ({ ubahBeranda, gagalBeranda = 0 } = {}) => {
  const asli = klien.defaults.adapter;
  const catatan = [];
  let sisaGagal = gagalBeranda;
  klien.defaults.adapter = async (config) => {
    catatan.push({ url: config.url, params: config.params ?? {} });
    if (config.url === '/beranda' && sisaGagal > 0) {
      sisaGagal -= 1;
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
    const respons = await asli(config);
    if (config.url === '/beranda' && ubahBeranda) {
      return { ...respons, data: { data: ubahBeranda(respons.data.data) } };
    }
    return respons;
  };
  return catatan;
};

const satuBagian = (data) => ({
  ...data,
  terbaik_per_aspek: ASPEK.map((a, i) => {
    const id =
      [
        [1, 2, 3, 4, 5, 6],
        [7, 8],
      ][i] ?? [];
    return { aspek: a.kode, kantor_pos: id.map((n) => kartu(n, a.kode, 95 - n)) };
  }),
  kecamatan_terbanyak: { kecamatan_id: 3 },
});

const tampilkanBeranda = () => tampilkanRute(ruteUser, '/');

describe('Beranda', () => {
  it('bagian < 3 kartu disembunyikan; subjudul memakai label, bukan kode aspek', async () => {
    bungkusAdapter({ ubahBeranda: satuBagian });
    tampilkanBeranda();

    const bagian = await screen.findByRole('region', { name: PELAYANAN.judulTerbaik });
    expect(screen.queryByRole('region', { name: ANTREAN.judulTerbaik })).not.toBeInTheDocument();
    expect(
      within(bagian).getByText(`Diurutkan menurut skor aspek ${PELAYANAN.label}`),
    ).toBeInTheDocument();
    expect(screen.queryByText(new RegExp(PELAYANAN.kode))).not.toBeInTheDocument();

    expect(within(bagian).getAllByRole('article')).toHaveLength(6);
    expect(within(bagian).getByRole('link', { name: 'Kantor Pos Contoh Uji 1' })).toHaveAttribute(
      'href',
      '/kantor-pos/1',
    );
    expect(within(bagian).getAllByText('Skor aspek 94')).toHaveLength(1);
    expect(
      within(bagian).getByRole('link', { name: `Lihat lebih banyak: ${PELAYANAN.judulTerbaik}` }),
    ).toHaveAttribute('href', `/terbaik/${PELAYANAN.kode}`);
  });

  it('semua bagian kurang dari 3 kartu: pesan kosong', async () => {
    bungkusAdapter({
      ubahBeranda: (data) => ({
        ...data,
        terbaik_per_aspek: ASPEK.map((a) => ({ aspek: a.kode, kantor_pos: [] })),
      }),
    });
    tampilkanBeranda();
    expect(
      await screen.findByText('Belum ada kantor pos dengan ulasan yang cukup untuk diurutkan'),
    ).toBeInTheDocument();
  });

  it('tombol cepat tamu: dua aspek + kecamatan dengan ulasan terbanyak', async () => {
    bungkusAdapter({ ubahBeranda: satuBagian });
    tampilkanBeranda();
    const cepat = await screen.findByRole('list', { name: 'Pencarian cepat' });
    expect(within(cepat).getByRole('link', { name: 'Antrean tercepat' })).toHaveAttribute(
      'href',
      '/cari?aspek=waktu_tunggu_antrean',
    );
    expect(within(cepat).getByRole('link', { name: 'Pelayanan terbaik' })).toHaveAttribute(
      'href',
      '/cari?aspek=pelayanan_petugas_staf',
    );
    expect(await within(cepat).findByRole('link', { name: 'Kec. Gajahmungkur' })).toHaveAttribute(
      'href',
      '/cari?kecamatan=3',
    );
  });

  it('tombol cepat user login: kecamatan dari lokasi tersimpan', async () => {
    bungkusAdapter({ ubahBeranda: satuBagian });
    await masukUserUji();
    tampilkanBeranda();
    const cepat = await screen.findByRole('list', { name: 'Pencarian cepat' });
    expect(await within(cepat).findByRole('link', { name: 'Kec. Tembalang' })).toHaveAttribute(
      'href',
      '/cari?kecamatan=15',
    );
    expect(
      within(cepat).queryByRole('link', { name: 'Kec. Gajahmungkur' }),
    ).not.toBeInTheDocument();
  });

  it('Recent Reviews: 6 kartu, "Muat ulasan lain" memakai kursor dari /beranda tanpa duplikat', async () => {
    const user = userEvent.setup();
    const catatan = bungkusAdapter();
    tampilkanBeranda();

    const bagian = await screen.findByRole('region', { name: 'Recent Reviews' });
    expect(within(bagian).getAllByRole('article')).toHaveLength(6);
    const tautanAwal = within(bagian)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));
    expect(tautanAwal.every((h) => /^\/kantor-pos\/\d+\?ulasan=\d+$/.test(h))).toBe(true);

    await user.click(within(bagian).getByRole('button', { name: 'Muat ulasan lain' }));
    expect(await within(bagian).findAllByRole('article')).toHaveLength(12);

    const permintaan = catatan.filter((c) => c.url === '/ulasan/terbaru');
    expect(permintaan).toHaveLength(1);
    expect(permintaan[0].params.sebelum).toBeTruthy();
    const semua = within(bagian)
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));
    expect(new Set(semua).size).toBe(12);
  });

  it('galat memuat: pesan + Coba lagi memuat ulang; Hero tetap tampil', async () => {
    const user = userEvent.setup();
    bungkusAdapter({ ubahBeranda: satuBagian, gagalBeranda: 1 });
    tampilkanBeranda();

    const galat = await screen.findByRole('alert');
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    await user.click(within(galat).getByRole('button', { name: 'Coba lagi' }));
    expect(await screen.findByRole('region', { name: PELAYANAN.judulTerbaik })).toBeInTheDocument();
  });

  it('Hero: Cari membuka /cari dengan q', async () => {
    const user = userEvent.setup();
    const router = tampilkanBeranda();
    const hero = await screen.findByRole('region', {
      name: 'Cari kantor pos terbaik menurut ulasan nyata',
    });
    const form = within(hero).getByRole('search', { name: 'Cari kantor pos' });
    await user.type(within(form).getByLabelText('Cari kantor pos'), '  Banyumanik ');
    await user.click(within(form).getByRole('button', { name: 'Cari' }));
    expect(router.state.location.pathname).toBe('/cari');
    expect(router.state.location.search).toBe('?q=Banyumanik');
  });
});

const ULASAN = {
  id: 901,
  sumber: 'google_maps',
  kantor: { id: 12, nama: 'Kantor Pos Contoh Banyumanik 1' },
  penulis: {
    nama: 'Nama Reviewer',
    foto: {
      jenis: 'unggahan',
      url: '/api/v1/foto-profil/7?v=1',
      url_kecil: '/api/v1/foto-profil/7?v=1&ukuran=kecil',
      inisial: 'NR',
      indeks_warna: 2,
    },
  },
  rating: null,
  teks: 'Antrean cepat.',
  tanggal_ulasan: '2026-11-20T09:00:00+07:00',
  foto: [],
  jumlah_membantu: 0,
  saya: { milik_saya: false, membantu: false },
  disembunyikan: null,
  disorot: false,
};

describe('KartuLokasi dan KartuUlasan', () => {
  const denganRouter = (isi) => render(<MemoryRouter>{isi}</MemoryRouter>);

  it('KartuLokasi: foto gagal → gambar bawaan; tanpa rating dan tanpa kecamatan', () => {
    denganRouter(
      <KartuLokasi
        kantor={{
          ...kartu(5, 'fasilitas_parkir', 70),
          foto_url: 'https://contoh.invalid/rusak.jpg',
          kecamatan_id: null,
          rating_rata: null,
        }}
      />,
    );
    const artikel = screen.getByRole('article');
    fireEvent.error(artikel.querySelector('img'));
    expect(artikel.querySelector('img')).toBeNull();
    expect(screen.getByText('Belum ada rating')).toBeInTheDocument();
    expect(screen.getByText('Kecamatan belum diketahui')).toBeInTheDocument();
    expect(screen.getByText('Skor aspek 70')).toBeInTheDocument();
  });

  it('KartuUlasan: foto versi kecil, label sumber, tautan sorot ulasan, tanpa bintang bila null', () => {
    denganRouter(<KartuUlasan ulasan={ULASAN} />);
    expect(screen.getByRole('article').querySelector('img')).toHaveAttribute(
      'src',
      '/api/v1/foto-profil/7?v=1&ukuran=kecil',
    );
    expect(screen.getByText('Google')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Rating/ })).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', {
        name: 'Lihat ulasan Nama Reviewer di Kantor Pos Contoh Banyumanik 1',
      }),
    ).toHaveAttribute('href', '/kantor-pos/12?ulasan=901');
  });
});

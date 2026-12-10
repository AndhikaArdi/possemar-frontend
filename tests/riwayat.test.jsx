import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.5: kriteria "selesai bila" (detail empat jenis pekerjaan + baris dilewati PA-08) dan
// saringan/pilihan run di URL. Grafik dan tata letak tabel dicek lewat tangkapan layar.

const RUTE = [...ruteUser, ruteAdmin];

beforeAll(() => muatHalamanAdmin(), 60_000);
const LAZY = { timeout: 10_000 };
const ALAMAT = '/dashboard-admin/pembaruan?tab=riwayat';
const cari = (router) => new URLSearchParams(router.state.location.search);

const detailRun = async (judul) =>
  (await screen.findByRole('heading', { name: judul }, LAZY)).closest('section');

// Pekerjaan contoh MSW: 204 Perbarui Data selesai, 205 Update Analisis selesai (4 gagal),
// 203 Tambah Kantor Pos dibatalkan, 199 Persetujuan Tempat, 206 Perbarui Data cron dilewati
const KASUS = [
  [
    'Perbarui Data',
    204,
    /^Detail: Perbarui Data/,
    (d) => {
      expect(within(d).getByRole('heading', { name: 'Hasil per kantor pos' })).toBeInTheDocument();
      expect(within(d).getByRole('heading', { name: 'Perubahan review' })).toBeInTheDocument();
      expect(within(d).getByRole('heading', { name: 'Linimasa' })).toBeInTheDocument();
      expect(within(d).getByRole('heading', { name: 'Biaya dan event Apify' })).toBeInTheDocument();
      expect(within(d).getByText('Ulasan Google tampil')).toBeInTheDocument();
    },
  ],
  [
    'Update Analisis',
    205,
    /^Detail: Update Analisis/,
    (d) => {
      expect(
        within(d).getByRole('table', { name: 'Perubahan skor karena Update Analisis' }),
      ).toBeInTheDocument();
      expect(within(d).getByRole('heading', { name: 'Batch' })).toBeInTheDocument();
      expect(within(d).getByText(/4 review gagal dianalisis/)).toBeInTheDocument();
    },
  ],
  [
    'Tambah Kantor Pos',
    203,
    /^Detail: Tambah Kantor Pos/,
    (d) => {
      expect(within(d).getByText('ChIJContohPercobaan0000001')).toBeInTheDocument();
      expect(within(d).getByText('Tidak disimpan')).toBeInTheDocument();
    },
  ],
  [
    'Persetujuan Tempat',
    199,
    /^Detail: Persetujuan Tempat/,
    (d) => {
      expect(within(d).getByText('Kantor Pos Contoh Candisari 1')).toBeInTheDocument();
    },
  ],
  [
    'cron dilewati (PA-08)',
    206,
    /^Detail: Perbarui Data/,
    (d) => {
      expect(
        within(d).getByText('Dilewati: Jeda 24 jam sejak run terakhir belum lewat.'),
      ).toBeInTheDocument();
      expect(within(d).queryByRole('heading', { name: 'Hasil per kantor pos' })).toBeNull();
    },
  ],
];

describe('Pembaruan Data · Riwayat', () => {
  it.each(KASUS)('detail %s tampil sesuai jenisnya', async (_nama, id, judul, periksa) => {
    await masukAdminUji('admin');
    tampilkanRute(RUTE, `${ALAMAT}&pekerjaan=${id}`);
    const d = await detailRun(judul);
    await waitFor(() => periksa(d));
  });

  it('saringan jenis dan status di URL menyaring daftar; klik baris membuka detail', async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin');
    const router = tampilkanRute(RUTE, `${ALAMAT}&jenis=analisis`);

    await screen.findByRole('table', { name: 'Riwayat pekerjaan' }, LAZY);
    const tabel = () => screen.getByRole('table', { name: 'Riwayat pekerjaan' });
    const baris = () => within(tabel()).queryAllByRole('button', { name: 'Update Analisis' });
    await waitFor(() => expect(baris()).toHaveLength(3));
    expect(within(tabel()).queryByRole('button', { name: 'Perbarui Data' })).toBeNull();

    await user.selectOptions(screen.getByLabelText('Status'), 'dilewati');
    await waitFor(() => expect(cari(router).get('status')).toBe('dilewati'));
    await waitFor(() => expect(baris()).toHaveLength(1));

    await user.click(baris()[0]);
    expect(cari(router).get('pekerjaan')).toBe('200');
    const d = await detailRun(/^Detail: Update Analisis/);
    expect(within(d).getByText('Dilewati: Pekerjaan lain sedang berjalan.')).toBeInTheDocument();
  });
});

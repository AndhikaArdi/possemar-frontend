import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.13: kriteria "selesai bila" (butir diedit pemilik di atas dan ikut badge) dan logika
// penting: Tetap sembunyikan (ganti alasan, "Lainnya" wajib keterangan, sekali kirim), Munculkan
// dari tabel. Tampilan dicek lewat tangkapan layar.

vi.mock('sweetalert2', () => ({ default: { fire: async () => ({ isConfirmed: true }) } }));

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const ALAMAT = '/dashboard-admin/moderasi?tab=ulasan-disembunyikan';

beforeAll(() => muatHalamanAdmin(), 60_000);

// Antrean lain dikosongkan agar badge menu = jumlah ulasan diedit setelah disembunyikan
const hanyaAntreanDiedit = (db) => {
  const kini = new Date().toISOString();
  db.laporanUlasan.forEach((l) => Object.assign(l, { ditinjau_pada: kini, ditinjau_oleh: 3 }));
  db.laporanTempat.forEach((l) => Object.assign(l, { ditinjau_pada: kini, ditinjau_oleh: 3 }));
  const dibalas = new Set(db.balasan.map((b) => b.laporan_saran_id));
  db.laporanSaran.splice(
    0,
    db.laporanSaran.length,
    ...db.laporanSaran.filter((l) => dibalas.has(l.id)),
  );
};

// Sembunyikan satu ulasan tampil langsung di data tiruan (MSW hanya punya sedikit contoh)
const sembunyikanDiDb = (db, tambahan = {}) => {
  const u = db.ulasan.find((x) => !x.disembunyikan_admin_pada && !x.hilang_pada && x.teks);
  Object.assign(u, {
    disembunyikan_admin_pada: new Date(Date.now() - 86_400_000).toISOString(),
    disembunyikan_oleh: 3,
    alasan_disembunyikan: 'Spam atau promosi',
    teks_saat_disembunyikan: u.teks,
    ...tambahan,
  });
  return u;
};

const catatPost = () => {
  const asli = klien.defaults.adapter;
  const catatan = [];
  const bungkus = async (config) => {
    if (config.method === 'post') catatan.push({ url: config.url, data: config.data });
    return asli(config);
  };
  bungkus.db = asli.db;
  klien.defaults.adapter = bungkus;
  return { catatan, pulihkan: () => (klien.defaults.adapter = asli) };
};

const badge = () => screen.getByRole('link', { name: /Moderasi/ });
const kartuDiedit = () =>
  screen.queryAllByText('Diedit pemilik, perlu ditinjau').map((el) => el.closest('section'));

const buka = async () => {
  await masukAdminUji('admin');
  tampilkanRute(RUTE, ALAMAT);
  await screen.findByRole('region', { name: 'Ulasan disembunyikan' }, LAZY);
};

describe('Moderasi: Ulasan Disembunyikan', () => {
  it('ulasan yang diedit pemilik tampil di atas sebagai kartu dan ikut badge; Tetap sembunyikan menurunkannya', async () => {
    const user = userEvent.setup();
    const db = klien.defaults.adapter.db();
    hanyaAntreanDiedit(db);
    // Pemilik ulasan tersembunyi lain mengedit ulasannya → dua butir perlu ditinjau
    sembunyikanDiDb(db, {
      diedit_setelah_disembunyikan_pada: new Date().toISOString(),
      teks: 'Teks baru dari pemilik setelah disembunyikan.',
    });
    await buka();

    await waitFor(() => expect(kartuDiedit()).toHaveLength(2));
    const tabel = screen.getByRole('region', { name: 'Ulasan disembunyikan' });
    kartuDiedit().forEach((k) =>
      // kartu berada sebelum tabel di dokumen
      expect(k.compareDocumentPosition(tabel) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy(),
    );
    expect(within(kartuDiedit()[0]).getByText('Teks lama')).toBeInTheDocument();
    // Butir yang perlu ditinjau tidak diulang di tabel
    expect(within(tabel).queryByText(/Teks baru dari pemilik/)).toBeNull();
    expect(
      screen.getByRole('tab', { name: /Ulasan Disembunyikan · 2 ulasan perlu ditinjau/ }),
    ).toBeInTheDocument();
    expect(await within(badge()).findByText('2')).toBeInTheDocument();

    const kartu = kartuDiedit().find((k) => k.textContent.includes('Teks baru dari pemilik'));
    await user.click(within(kartu).getByRole('button', { name: 'Tetap sembunyikan' }));
    await waitFor(() => expect(kartuDiedit()).toHaveLength(1));
    expect(await within(badge()).findByText('1')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /1 ulasan perlu ditinjau/ })).toBeInTheDocument();
    expect(
      within(screen.getByRole('table', { name: 'Ulasan disembunyikan' })).getByText(
        /Teks baru dari pemilik/,
      ),
    ).toBeInTheDocument();
  });

  it('Tetap sembunyikan dengan alasan baru: "Lainnya" wajib keterangan; dua klik = satu kiriman', async () => {
    const user = userEvent.setup();
    await buka();
    const kartu = (
      await waitFor(() => {
        const k = kartuDiedit();
        expect(k.length).toBeGreaterThan(0);
        return k;
      })
    )[0];
    const id = klien.defaults.adapter
      .db()
      .ulasan.find((u) => u.diedit_setelah_disembunyikan_pada).id;
    const rekam = catatPost();
    try {
      await user.selectOptions(
        within(kartu).getByRole('combobox', {
          name: 'Alasan bila tetap disembunyikan (boleh diganti)',
        }),
        'Lainnya (wajib isi keterangan)',
      );
      await user.click(within(kartu).getByRole('button', { name: 'Tetap sembunyikan' }));
      expect(within(kartu).getByText('Wajib diisi.')).toBeInTheDocument();
      expect(rekam.catatan).toEqual([]);

      await user.type(
        within(kartu).getByRole('textbox', { name: /^Keterangan/ }),
        'Masih berisi promosi',
      );
      const tombol = within(kartu).getByRole('button', { name: 'Tetap sembunyikan' });
      fireEvent.click(tombol);
      fireEvent.click(tombol);
      await waitFor(() => expect(kartu.isConnected).toBe(false));
      expect(rekam.catatan).toHaveLength(1);
      expect(rekam.catatan[0].url).toBe(`/admin/ulasan/${id}/tetap-sembunyikan`);
      expect(JSON.parse(rekam.catatan[0].data)).toEqual({
        alasan: 'lainnya',
        keterangan: 'Masih berisi promosi',
      });
    } finally {
      rekam.pulihkan();
    }
  });

  it('Munculkan dari tabel: konfirmasi, baris hilang dari daftar disembunyikan', async () => {
    const user = userEvent.setup();
    sembunyikanDiDb(klien.defaults.adapter.db());
    await buka();
    const tabel = await screen.findByRole('table', { name: 'Ulasan disembunyikan' }, LAZY);
    const tombol = () =>
      within(screen.getByRole('table', { name: 'Ulasan disembunyikan' })).queryAllByRole('button', {
        name: 'Munculkan',
      });
    await waitFor(() => expect(tombol().length).toBeGreaterThan(0));
    const awal = tombol().length;
    expect(within(tabel).getAllByRole('row').length).toBeGreaterThan(1);
    await user.click(tombol()[0]);
    await waitFor(() => expect(tombol()).toHaveLength(awal - 1));
  });
});

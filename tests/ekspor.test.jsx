import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import { buatDb } from '@apis/mock/db';
import { layani } from '@apis/mock/layani';
import { RUTE_ADMIN, tokenAdmin } from '@apis/mock/ruteAdmin';
import { kalimatRingkasan, namaBerkasEkspor } from '@helpers/ekspor';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.16: kriteria "selesai bila" (window.print() hanya setelah halaman cetak siap; halaman
// cetak tanpa sidebar; nama berkas sesuai aturan fitur_admin_ekspor.md 5) dan logika penting:
// validasi dialog, parameter A-28/A-29, kalimat ringkasan. Tampilan A4 dicek lewat tangkapan
// layar dan Ctrl+P manual.

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };

beforeAll(() => muatHalamanAdmin(), 60_000);

let unduhan;
beforeEach(() => {
  unduhan = [];
  vi.spyOn(window, 'open').mockImplementation(() => ({}));
  vi.spyOn(window, 'print').mockImplementation(() => {});
  URL.createObjectURL = vi.fn(() => 'blob:uji');
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function catat() {
    unduhan.push(this.download);
  });
});
afterEach(() => vi.restoreAllMocks());

const catatGet = () => {
  const asli = klien.defaults.adapter;
  const catatan = [];
  const bungkus = async (config) => {
    catatan.push({ url: config.url, params: { ...config.params } });
    return asli(config);
  };
  bungkus.db = asli.db;
  klien.defaults.adapter = bungkus;
  return { catatan, pulihkan: () => (klien.defaults.adapter = asli) };
};

// Nama berkas dari mock A-28 (aturan backend) untuk satu set parameter
const namaServer = (query) => {
  const db = buatDb();
  const h = layani(db, RUTE_ADMIN, {
    method: 'GET',
    path: '/admin/ekspor/data',
    query,
    header: { authorization: `Bearer ${tokenAdmin(db.admin[0])}` },
  });
  return h.body.data;
};

describe('Ekspor', () => {
  it('nama berkas cadangan sama dengan aturan server; kalimat ringkasan dari angka', () => {
    for (const [q, namaKantor] of [
      ['cakupan=kota', null],
      ['cakupan=kecamatan&id=9&periode=90h', null],
      ['cakupan=kecamatan&id=1,2,9&periode=30h', null],
      ['cakupan=kantor_pos&id=1&periode=semua', 'Kantor Pos Contoh Banyumanik 1'],
      ['cakupan=aspek&id=fasilitas_parkir', null],
    ]) {
      const d = namaServer(q);
      const p = Object.fromEntries(new URLSearchParams(q));
      expect(namaBerkasEkspor({ periode: '12b', ...p }, { namaKantor })).toBe(d.info.nama_berkas);
    }
    const kalimat = kalimatRingkasan({
      info: { cakupan: 'kecamatan', id: '9', filter: { periode: '12b' } },
      aspek: [
        { aspek: 'pelayanan_petugas_staf', skor: 31, perubahan: -17 },
        { aspek: 'fasilitas_parkir', skor: 39, perubahan: 4 },
        { aspek: 'waktu_tunggu_antrean', skor: 60, perubahan: -20 },
      ],
      wilayah: { banding_kota: [{ aspek: 'pelayanan_petugas_staf', skor_kota: 58 }] },
    });
    expect(kalimat).toEqual([
      'Skor pelayanan petugas di Kec. Pedurungan 31, turun 17 poin dibanding 12 bulan sebelumnya dan 27 poin di bawah rata-rata kota.',
      'Perubahan terbesar lainnya: waktu tunggu turun 20 poin.',
    ]);
  });

  it('dialog: validasi tanpa request, lalu PDF di tab baru + Excel dengan parameter dan nama yang benar', async () => {
    const user = userEvent.setup();
    await masukAdminUji('pemantau');
    tampilkanRute(RUTE, '/dashboard-admin?periode=90h');
    await user.click(await screen.findByRole('button', { name: 'Ekspor' }, LAZY));
    const d = await screen.findByRole('dialog', { name: 'Ekspor laporan' });
    const rekam = catatGet();
    try {
      await user.selectOptions(within(d).getByRole('combobox', { name: 'Cakupan' }), 'beberapa');
      await user.click(within(d).getByRole('checkbox', { name: 'Pedurungan' }));
      await user.click(within(d).getByRole('button', { name: 'Buat laporan' }));
      expect(within(d).getByText('Pilih 2–16 kecamatan.')).toBeInTheDocument();
      expect(window.open).not.toHaveBeenCalled();
      expect(rekam.catatan.filter((c) => c.url.startsWith('/admin/ekspor'))).toEqual([]);

      await user.click(within(d).getByRole('checkbox', { name: 'Banyumanik' }));
      await user.click(within(d).getByRole('checkbox', { name: 'Candisari' }));
      await user.click(within(d).getByRole('checkbox', { name: 'Tren bulanan' }));
      await user.click(within(d).getByRole('checkbox', { name: /Contoh ulasan negatif/ }));
      const kirim = within(d).getByRole('button', { name: 'Buat laporan' });
      fireEvent.click(kirim);
      fireEvent.click(kirim);
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    } finally {
      rekam.pulihkan();
    }
    expect(window.open).toHaveBeenCalledTimes(1);
    const url = window.open.mock.calls[0][0];
    expect(url).toContain(
      '#/dashboard-admin/cetak?cakupan=kecamatan&id=1%2C2%2C9&periode=90h&sumber=semua&contoh=0&bagian=ringkasan%2Caspek%2Cwilayah%2Cperhatian%2Cmetode',
    );
    const excel = rekam.catatan.filter((c) => c.url === '/admin/ekspor/excel');
    expect(excel).toHaveLength(1);
    expect(excel[0].params).toEqual({
      cakupan: 'kecamatan',
      id: '1,2,9',
      periode: '90h',
      sumber: 'semua',
    });
    expect(unduhan).toEqual([
      `${namaServer('cakupan=kecamatan&id=1,2,9&periode=90h').info.nama_berkas}.xlsx`,
    ]);
  });

  it('halaman cetak: tanpa sidebar, judul = nama berkas, bagian terpilih saja; print setelah siap', async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin');
    tampilkanRute(
      RUTE,
      '/dashboard-admin/cetak?cakupan=kecamatan&id=9&periode=12b&sumber=semua&contoh=2&bagian=ringkasan,contoh,metode',
    );
    await screen.findByRole('button', { name: /Menyiapkan grafik|Cetak/ }, LAZY);
    expect(document.querySelector('aside[aria-label="Menu admin"]')).toBeNull();
    const cetak = await screen.findByRole('button', { name: 'Cetak / Simpan sebagai PDF' }, LAZY);
    expect(document.querySelector('[data-siap-cetak]')).toHaveAttribute('data-siap-cetak', 'ya');
    const nama = namaServer('cakupan=kecamatan&id=9').info.nama_berkas;
    expect(document.title).toBe(nama);
    expect(screen.getByText(`Pratinjau PDF (A4) · ${nama}.pdf`)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Laporan Analisis Ulasan Kantor Pos · Kecamatan Pedurungan',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Catatan metode dan keterbatasan' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Tren bulanan' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'Skor per aspek' })).toBeNull();
    expect(window.print).not.toHaveBeenCalled();
    await user.click(cetak);
    expect(window.print).toHaveBeenCalledTimes(1);
  });

  it('tombol cetak nonaktif dan print tidak terpanggil selama data belum ada', async () => {
    await masukAdminUji('admin');
    const asli = klien.defaults.adapter;
    let lepas;
    const tahan = new Promise((r) => {
      lepas = r;
    });
    const bungkus = async (config) => {
      if (config.url === '/admin/ekspor/data') await tahan;
      return asli(config);
    };
    bungkus.db = asli.db;
    klien.defaults.adapter = bungkus;
    try {
      tampilkanRute(RUTE, '/dashboard-admin/cetak?cakupan=kota');
      const tombol = await screen.findByRole('button', { name: 'Menyiapkan grafik…' }, LAZY);
      expect(tombol).toBeDisabled();
      fireEvent.click(tombol);
      expect(window.print).not.toHaveBeenCalled();
      lepas();
      await screen.findByRole('button', { name: 'Cetak / Simpan sebagai PDF' }, LAZY);
    } finally {
      klien.defaults.adapter = asli;
    }
  });

  it('Jelajah Ulasan: Excel hasil filter memakai cakupan=ulasan + filter halaman', async () => {
    const user = userEvent.setup();
    await masukAdminUji('admin');
    tampilkanRute(RUTE, '/dashboard-admin/ulasan?sentimen=negative&aspek=fasilitas_parkir');
    const tombol = await screen.findByRole('button', { name: 'Ekspor hasil filter (Excel)' }, LAZY);
    const rekam = catatGet();
    try {
      await user.click(tombol);
      await waitFor(() => expect(unduhan).toHaveLength(1));
    } finally {
      rekam.pulihkan();
    }
    const excel = rekam.catatan.filter((c) => c.url === '/admin/ekspor/excel');
    expect(excel).toHaveLength(1);
    expect(excel[0].params).toMatchObject({
      cakupan: 'ulasan',
      sentimen: 'negative',
      aspek: 'fasilitas_parkir',
      periode: '12b',
    });
    expect(unduhan[0]).toMatch(/^PosSemar_Ulasan_12-bulan_\d{4}-\d{2}-\d{2}\.xlsx$/);
  });
});

import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import * as analitik from '@apis/admin/analitik';
import klien from '@apis/client';
import { ASPEK, cariAspek } from '@data/aspek';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.8: kriteria "selesai bila" (11 tab termasuk `lainnya` + "isi campuran", Definisi dan
// Cakupan persis daftar_11_aspek.md, tabel 10 baris + Perubahan) dan logika urutan kecamatan,
// tautan, serta kode aspek tak dikenal. Tata letak dan grafik dicek lewat tangkapan layar.

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };

beforeAll(() => muatHalamanAdmin(), 60_000);

const buka = async (kode = 'pelayanan_petugas_staf', cari = '') => {
  await masukAdminUji('pemantau');
  const router = tampilkanRute(RUTE, `/dashboard-admin/aspek/${kode}${cari}`);
  await screen.findByRole('heading', { name: 'Skor per kecamatan' }, LAZY);
  return router;
};
// Bungkus adapter tiruan: hitung/ubah respons A-24 (pola ringkasan.test.jsx)
const bungkusAdapter = (ubah) => {
  const asli = klien.defaults.adapter;
  const catatan = [];
  const bungkus = async (config) => {
    if (config.url.startsWith('/admin/aspek/')) catatan.push(config.url);
    const r = await asli(config);
    if (!config.url.startsWith('/admin/aspek/')) return r;
    return ubah ? { ...r, data: { ...r.data, data: ubah(r.data.data) } } : r;
  };
  bungkus.db = asli.db;
  klien.defaults.adapter = bungkus;
  return { catatan, pulihkan: () => (klien.defaults.adapter = asli) };
};
const lokasi = (router) => router.state.location.pathname + router.state.location.search;

describe('Analisis per Aspek', () => {
  it('11 tab (10 aspek + Lainnya); ganti tab membawa filter; Definisi dan Cakupan persis', async () => {
    const user = userEvent.setup();
    const router = await buka('pelayanan_petugas_staf', '?periode=30h');
    const tab = within(screen.getByRole('tablist', { name: 'Pilih aspek' })).getAllByRole('tab');
    expect(tab.map((t) => t.textContent)).toEqual([...ASPEK.map((a) => a.labelPendek), 'Lainnya']);
    expect(tab[0]).toHaveAttribute('aria-selected', 'true');
    const p = cariAspek('pelayanan_petugas_staf');
    expect(screen.getByText(p.definisi)).toBeInTheDocument();
    expect(screen.getByText(p.cakupan)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Parkir' }));
    await waitFor(() =>
      expect(lokasi(router)).toBe('/dashboard-admin/aspek/fasilitas_parkir?periode=30h'),
    );
    expect(
      await screen.findByText('ketersediaan dan pengelolaan parkir.', {}, LAZY),
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Parkir' })).toHaveAttribute('aria-selected', 'true');
  });

  it('Lainnya: catatan isi campuran, cakupan 6 butir, tanpa peringkat', async () => {
    await buka('lainnya');
    expect(screen.getByText('Isi campuran.')).toBeInTheDocument();
    expect(
      screen.getByText('relevan dengan kantor pos tetapi di luar 10 aspek lain.'),
    ).toBeInTheDocument();
    const cakupan = screen.getByText('Cakupan').nextElementSibling;
    expect(
      within(cakupan)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual([
      // Salinan daftar_11_aspek.md bagian 11 (guideline_v1)
      'aplikasi digital (POSAJA, POSPAY, dan lainnya);',
      'website PosIND;',
      'keamanan kantor secara keseluruhan;',
      'kehilangan barang pribadi di area kantor;',
      'layanan pendukung non-inti;',
      'kantor pindah tanpa informasi lokasi baru.',
    ]);
    expect(screen.getByText('Lainnya tidak diperingkat')).toBeInTheDocument();
  });

  it('tabel terendah/tertinggi: maks. 10 baris, kolom Perubahan, kantor pos membuka detailnya', async () => {
    const user = userEvent.setup();
    const router = await buka('waktu_tunggu_antrean');
    const { data } = await analitik.aspek('waktu_tunggu_antrean', {});
    for (const [judul, daftar] of [
      ['Kantor pos dengan skor terendah', data.terendah],
      ['Kantor pos dengan skor tertinggi', data.tertinggi],
    ]) {
      const tabel = screen.getByRole('table', { name: judul });
      const kepala = within(tabel)
        .getAllByRole('columnheader')
        .map((th) => th.textContent);
      expect(kepala).toEqual(['#', 'Kantor pos', 'Kecamatan', 'Skor', 'Sebutan', 'Perubahan']);
      const baris = within(tabel).getAllByRole('row').slice(1);
      expect(baris).toHaveLength(Math.min(10, daftar.length));
      expect(baris.length).toBeLessThanOrEqual(10);
      expect(baris[0]).toHaveTextContent(daftar[0].nama);
    }
    const pertama = data.terendah[0];
    const tabel = screen.getByRole('table', { name: 'Kantor pos dengan skor terendah' });
    await user.click(within(tabel).getByRole('button', { name: pertama.nama }));
    await waitFor(() => expect(lokasi(router)).toBe(`/dashboard-admin/kantor-pos/${pertama.id}`));
  });

  it('skor per kecamatan: terendah di atas, Data kurang di bawah; klik membuka Peta Wilayah', async () => {
    const user = userEvent.setup();
    const adapter = bungkusAdapter((d) => ({
      ...d,
      per_kecamatan: d.per_kecamatan.map((k, i) =>
        i === 0 ? { ...k, skor: 90, n: 3 } : i === 1 ? { ...k, skor: 1, n: 40 } : k,
      ),
    }));
    try {
      const router = await buka('fasilitas_parkir');
      const daftar = within(
        screen.getByRole('heading', { name: 'Skor per kecamatan' }).closest('section'),
      ).getAllByRole('button');
      expect(daftar).toHaveLength(16);
      expect(daftar[0]).toHaveAccessibleName(/: skor 1, 40 sebutan/);
      const nama = daftar.map((b) => b.getAttribute('aria-label'));
      const kurang = nama.map((n) => n.includes(': Data kurang,'));
      // n = 3 dengan skor 90 tetap "Data kurang"; semua baris Data kurang di bawah baris berskor
      const asliData = (await analitik.aspek('fasilitas_parkir', {})).data.per_kecamatan;
      expect(nama).toContain(`${asliData[0].nama}: Data kurang, 3 sebutan. Buka di Peta Wilayah`);
      expect(kurang.indexOf(true)).toBeGreaterThan(kurang.lastIndexOf(false));
      const id = asliData[1].kecamatan_id;
      await user.click(daftar[0]);
      await waitFor(() =>
        expect(lokasi(router)).toBe(
          `/dashboard-admin/wilayah?kecamatan=${id}&aspek=fasilitas_parkir`,
        ),
      );
    } finally {
      adapter.pulihkan();
    }
  });

  it('kode aspek tak dikenal → halaman tidak ditemukan tanpa request', async () => {
    await masukAdminUji('admin');
    const adapter = bungkusAdapter();
    tampilkanRute(RUTE, '/dashboard-admin/aspek/bukan_aspek');
    expect(
      await screen.findByRole('heading', { name: 'Halaman tidak ditemukan' }, LAZY),
    ).toBeInTheDocument();
    await new Promise((selesai) => setTimeout(selesai, 100));
    expect(adapter.catatan).toEqual([]);
    adapter.pulihkan();
  });
});

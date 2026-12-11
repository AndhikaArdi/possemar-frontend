import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import * as analitik from '@apis/admin/analitik';
import klien from '@apis/client';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.9: kriteria "selesai bila" (kolom bawaan Pelayanan petugas; laporan data tempat dan
// "Ada laporan" tidak muncul untuk Pemantau) dan logika penting: pilihan di URL, saringan cepat,
// data kurang di bawah, kembali ke daftar yang sama, id tak dikenal. Tata letak dan grafik dicek
// lewat tangkapan layar.

const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const DAFTAR = '/dashboard-admin/kantor-pos';

beforeAll(() => muatHalamanAdmin(), 60_000);

const cari = (router) => Object.fromEntries(new URLSearchParams(router.state.location.search));
const tabel = () => screen.getByRole('table', { name: 'Daftar kantor pos' });
const kepala = () =>
  within(tabel())
    .getAllByRole('columnheader')
    .map((th) => th.textContent.replace(/[↑↓]/g, '').trim());
const chip = (nama) =>
  within(screen.getByRole('group', { name: 'Saringan cepat' })).queryByRole('button', {
    name: nama,
  });

const bukaDaftar = async (peran, alamat = DAFTAR) => {
  await masukAdminUji(peran);
  const router = tampilkanRute(RUTE, alamat);
  await screen.findByRole('table', { name: 'Daftar kantor pos' }, LAZY);
  return router;
};

describe('Per Kantor Pos admin', () => {
  it('kolom skor bawaan Pelayanan petugas; kolom aspek dan urut ditulis ke URL dan dikirim ke API', async () => {
    const user = userEvent.setup();
    const router = await bukaDaftar('admin');
    expect(kepala()).toEqual([
      'Kantor pos',
      'Kecamatan',
      'Rating',
      'Ulasan (periode)',
      '% negatif',
      'Pelayanan petugas',
      'vs periode lalu',
      'Data diperbarui',
    ]);
    expect(cari(router)).toEqual({});
    expect(screen.getByRole('columnheader', { name: /% negatif/ })).toHaveAttribute(
      'aria-sort',
      'descending',
    );

    await user.selectOptions(screen.getByRole('combobox', { name: 'Kolom skor aspek' }), 'Parkir');
    await waitFor(() => expect(cari(router).aspek).toBe('fasilitas_parkir'));
    await waitFor(() => expect(kepala()[5]).toBe('Parkir'));

    await user.click(within(tabel()).getByRole('button', { name: /^Rating/ }));
    await waitFor(() => expect(cari(router).urut).toBe('rating'));
    await waitFor(() =>
      expect(screen.getByRole('combobox', { name: 'Urutkan' })).toHaveValue('rating'),
    );
    const { daftar } = await analitik
      .kantor({ aspek: 'fasilitas_parkir', urut: 'rating' })
      .then((r) => ({ daftar: r.data }));
    await waitFor(() =>
      expect(within(tabel()).getAllByRole('row')[1]).toHaveTextContent(daftar[0].nama),
    );
  });

  it('saringan cepat di URL; data kurang selalu di kelompok bawah', async () => {
    const user = userEvent.setup();
    const router = await bukaDaftar('admin');
    const { data } = await analitik.kantor({ aspek: 'pelayanan_petugas_staf' });
    const perhatian = data.filter((b) => b.penanda.perlu_perhatian);
    const kurang = data.filter((b) => !b.data_cukup);
    expect(chip(`Semua ${data.length}`)).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/^Data kurang \(kurang dari 5 sebutan/)).toBeInTheDocument();
    const grupKurang = screen.getByText(/^Data kurang \(kurang dari 5 sebutan/).closest('tbody');
    kurang.forEach((b) => expect(within(grupKurang).getByText(b.nama)).toBeInTheDocument());

    await user.click(chip(`Perlu perhatian ${perhatian.length}`));
    await waitFor(() => expect(cari(router).saring).toBe('perhatian'));
    const namaBaris = () =>
      within(tabel())
        .getAllByRole('button')
        .filter((b) => b.closest('td'))
        .map((b) => b.textContent);
    // Tabel digambar ulang setelah URL berubah
    await waitFor(() => expect(namaBaris()).toHaveLength(perhatian.length));
    const nama = namaBaris();
    perhatian.forEach((b) => expect(nama.some((n) => n.startsWith(b.nama))).toBe(true));
    expect(
      screen.getByText(`Menampilkan ${perhatian.length} dari ${data.length} kantor pos`, {
        exact: false,
      }),
    ).toBeInTheDocument();
  });

  it('cari nama: dikirim setelah jeda, di URL, dan daftar menyempit', async () => {
    const user = userEvent.setup();
    const router = await bukaDaftar('pemantau');
    await user.type(screen.getByRole('searchbox', { name: 'Cari nama kantor pos' }), 'tugu');
    await waitFor(() => expect(cari(router).q).toBe('tugu'));
    await waitFor(() => {
      const nama = within(tabel())
        .getAllByRole('button')
        .filter((b) => b.closest('td'))
        .map((b) => b.textContent);
      expect(nama.length).toBeGreaterThan(0);
      nama.forEach((n) => expect(n).toMatch(/Tugu/));
    });
  });

  it('Admin: chip dan lencana "Ada laporan", detail berisi Laporan data tempat dan Ubah data', async () => {
    const user = userEvent.setup();
    const router = await bukaDaftar('admin');
    const { data } = await analitik.kantor({ aspek: 'pelayanan_petugas_staf' });
    const berlapor = data.filter((b) => b.penanda.ada_laporan);
    expect(berlapor.length).toBeGreaterThan(0);
    expect(chip(`Ada laporan ${berlapor.length}`)).toBeInTheDocument();
    expect(within(tabel()).getAllByText('Ada laporan')).toHaveLength(berlapor.length);

    const idLapor = klien.defaults.adapter.db().laporanTempat[0].kantor_id;
    await user.click(
      within(tabel()).getByRole('button', {
        name: new RegExp(`^${data.find((b) => b.id === idLapor).nama}`),
      }),
    );
    await waitFor(() => expect(router.state.location.pathname).toBe(`${DAFTAR}/${idLapor}`));
    expect(
      await screen.findByRole('heading', { name: 'Laporan data tempat' }, LAZY),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ubah data' })).toHaveAttribute(
      'href',
      `/dashboard-admin/data-kantor-pos?ubah=${idLapor}`,
    );
  });

  it('Pemantau: tanpa "Ada laporan" di daftar, detail tanpa laporan data tempat dan Ubah data', async () => {
    const user = userEvent.setup();
    const router = await bukaDaftar('pemantau', `${DAFTAR}?saring=laporan&urut=nama`);
    expect(chip(/^Ada laporan/)).toBeNull();
    expect(chip(/^Semua/)).toHaveAttribute('aria-pressed', 'true');
    expect(within(tabel()).queryByText('Ada laporan')).toBeNull();

    const idLapor = klien.defaults.adapter.db().laporanTempat[0].kantor_id;
    const baris = (await analitik.kantor({ aspek: 'pelayanan_petugas_staf' })).data.find(
      (b) => b.id === idLapor,
    );
    await user.click(within(tabel()).getByRole('button', { name: new RegExp(`^${baris.nama}`) }));
    expect(await screen.findByRole('heading', { name: 'Profil aspek' }, LAZY)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Laporan data tempat' })).toBeNull();
    expect(
      screen.getByText('Laporan data tempat dari user hanya terlihat oleh Admin dan Superuser.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Ubah data' })).toBeNull();
    expect(screen.queryByText('Ada laporan')).toBeNull();

    await user.click(screen.getByRole('button', { name: '← Semua kantor pos' }));
    await waitFor(() => expect(router.state.location.pathname).toBe(DAFTAR));
    expect(cari(router)).toEqual({ saring: 'laporan', urut: 'nama' });
  });

  it('detail: profil aspek 10 baris dengan dua garis pembanding (kecamatan, kota)', async () => {
    await masukAdminUji('admin');
    tampilkanRute(RUTE, `${DAFTAR}/1`);
    expect(await screen.findByRole('heading', { name: 'Profil aspek' }, LAZY)).toBeInTheDocument();
    const profil = screen.getByRole('heading', { name: 'Profil aspek' }).closest('section');
    expect(within(profil).getAllByRole('listitem')).toHaveLength(10);
    expect(
      within(profil).getByText(/garis = rata-rata kecamatan; garis pudar = rata-rata kota/),
    ).toBeInTheDocument();
    expect(profil.querySelectorAll('[data-garis="pembanding2"]').length).toBeGreaterThan(0);
  });

  it('id kantor pos tak dikenal → halaman tidak ditemukan', async () => {
    await masukAdminUji('admin');
    tampilkanRute(RUTE, `${DAFTAR}/9999`);
    expect(
      await screen.findByRole('heading', { name: 'Halaman tidak ditemukan' }, LAZY),
    ).toBeInTheDocument();
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import * as publik from '@apis/publik';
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

const db = () => klien.defaults.adapter.db();
const bagian = () => screen.findByRole('region', { name: 'Ulasan' });
const kartu = async () => within(await bagian()).findAllByRole('article');
const namaKartu = (el) => el.querySelector('p.font-bold')?.textContent;
// Daftar yang diharapkan, dari data tiruan yang sama dengan halaman
const harapan = async (kantorId, params = {}) =>
  (await publik.ulasanKantor(kantorId, { batas: 10, ...params })).data;

describe('Bagian Ulasan', () => {
  it('tamu: 10 ulasan terbaru, label sumber, tanpa Membantu/Laporkan; Muat ulasan lain', async () => {
    const user = userEvent.setup();
    const awal = await harapan(1);
    const semua = db().ulasan.filter((u) => u.kantor_id === 1 && !u.hilang_pada).length;
    tampilkanRute(ruteUser, '/kantor-pos/1');

    const daftar = await kartu();
    expect(daftar).toHaveLength(10);
    expect(daftar.map((k) => k.id)).toEqual(awal.map((u) => `ulasan-${u.id}`));
    expect(within(daftar[0]).getByText(awal[0].sumber === 'web' ? 'Web' : 'Google')).toBeVisible();
    const sekitar = await bagian();
    expect(within(sekitar).queryByRole('button', { name: /^Membantu/ })).not.toBeInTheDocument();
    expect(within(sekitar).queryByRole('button', { name: 'Laporkan' })).not.toBeInTheDocument();

    await user.click(within(sekitar).getByRole('button', { name: 'Muat ulasan lain' }));
    await waitFor(async () => expect(await kartu()).toHaveLength(20));
    await user.click(within(sekitar).getByRole('button', { name: 'Muat ulasan lain' }));
    await waitFor(async () => expect(await kartu()).toHaveLength(semua));
    expect(
      within(sekitar).queryByRole('button', { name: 'Muat ulasan lain' }),
    ).not.toBeInTheDocument();
  });

  it('urutan Paling membantu dan saringan sumber/aspek', async () => {
    const user = userEvent.setup();
    tampilkanRute(ruteUser, '/kantor-pos/1');
    const sekitar = await bagian();
    await kartu();

    const membantu = await harapan(1, { urut: 'membantu' });
    await user.selectOptions(within(sekitar).getByLabelText('Urutkan'), 'membantu');
    await waitFor(async () => expect((await kartu())[0].id).toBe(`ulasan-${membantu[0].id}`));

    const web = await harapan(1, { urut: 'membantu', sumber: 'web' });
    const tombolWeb = within(sekitar).getByRole('button', { name: 'Web' });
    await user.click(tombolWeb);
    expect(tombolWeb).toHaveAttribute('aria-pressed', 'true');
    await waitFor(async () => expect(await kartu()).toHaveLength(web.length));
    for (const k of await kartu()) expect(within(k).getByText('Web')).toBeInTheDocument();

    const aspek = await harapan(1, { urut: 'membantu', sumber: 'web', aspek: 'fasilitas_parkir' });
    await user.selectOptions(
      within(sekitar).getByLabelText('Saring ulasan menurut aspek'),
      'fasilitas_parkir',
    );
    expect(within(sekitar).getByText('Aspek: Parkir')).toBeInTheDocument();
    if (aspek.length === 0) {
      expect(await within(sekitar).findByText('Tidak ada ulasan yang cocok')).toBeInTheDocument();
      await user.click(within(sekitar).getByRole('button', { name: 'Hapus saringan' }));
      expect(within(sekitar).getByRole('button', { name: 'Semua sumber' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    } else {
      await waitFor(async () => expect(await kartu()).toHaveLength(aspek.length));
    }
  });

  it('?ulasan=: ulasan itu disematkan di atas, disorot, digulir; tidak muncul dua kali', async () => {
    const user = userEvent.setup();
    const target = db()
      .ulasan.filter((u) => u.kantor_id === 1 && !u.hilang_pada)
      .sort((a, b) => a.tanggal_ulasan.localeCompare(b.tanggal_ulasan))[0];
    const router = tampilkanRute(ruteUser, `/kantor-pos/1?ulasan=${target.id}`);

    const daftar = await kartu();
    expect(daftar[0]).toHaveAttribute('id', `ulasan-${target.id}`);
    expect(daftar[0]).toHaveClass('bg-terpilih');
    await waitFor(() => expect(daftar[0]).toHaveFocus());
    expect(gulir).toHaveBeenCalled();

    const sekitar = await bagian();
    await user.click(within(sekitar).getByRole('button', { name: 'Muat ulasan lain' }));
    await user.click(await within(sekitar).findByRole('button', { name: 'Muat ulasan lain' }));
    await waitFor(() =>
      expect(within(sekitar).queryByRole('button', { name: 'Muat ulasan lain' })).toBeNull(),
    );
    const id = (await kartu()).map((k) => k.id);
    expect(new Set(id).size).toBe(id.length);

    await user.selectOptions(within(sekitar).getByLabelText('Urutkan'), 'membantu');
    expect(router.state.location.search).toBe('');
  });

  it('?ulasan= yang sudah tidak ada: "Ulasan ini tidak tersedia lagi" lalu daftar biasa', async () => {
    const hilang = db().ulasan.find((u) => u.kantor_id === 1 && u.hilang_pada);
    tampilkanRute(ruteUser, `/kantor-pos/1?ulasan=${hilang.id}`);
    expect(await screen.findByText('Ulasan ini tidak tersedia lagi.')).toBeInTheDocument();
    expect(await kartu()).toHaveLength(10);
    await waitFor(() => expect(screen.getByRole('region', { name: 'Ulasan' })).toHaveFocus());
  });

  it('pemilik melihat ulasannya yang disembunyikan admin beserta alasannya; tamu tidak', async () => {
    const ulasan = db().ulasan.find((u) => u.pengguna_id === 7 && u.disembunyikan_admin_pada);
    tampilkanRute(ruteUser, `/kantor-pos/${ulasan.kantor_id}`);
    await kartu();
    expect(screen.queryByText('Disembunyikan oleh admin')).not.toBeInTheDocument();
  });

  it('pemilik (login): label "Disembunyikan oleh admin", alasan, Menunggu tinjauan admin; tanpa Membantu', async () => {
    const pengguna = await masukUserUji();
    const ulasan = db().ulasan.find((u) => u.pengguna_id === 7 && u.disembunyikan_admin_pada);
    tampilkanRute(ruteUser, `/kantor-pos/${ulasan.kantor_id}`);

    const milik = (await kartu()).find((k) => k.id === `ulasan-${ulasan.id}`);
    expect(namaKartu(milik)).toBe(`${pengguna.nama_tampilan} (kamu)`);
    expect(within(milik).getByText('Disembunyikan oleh admin')).toBeInTheDocument();
    expect(milik).toHaveTextContent(`Alasan: ${ulasan.alasan_disembunyikan}`);
    expect(within(milik).getByText('Menunggu tinjauan admin')).toBeInTheDocument();
    expect(within(milik).queryByRole('button', { name: /^Membantu/ })).not.toBeInTheDocument();
  });

  it('foto ulasan 72 px membuka ukuran penuh di tab baru', async () => {
    const ulasan = db().ulasan.find((u) => u.foto.length > 0 && u.pengguna_id === 7);
    tampilkanRute(ruteUser, `/kantor-pos/${ulasan.kantor_id}?ulasan=${ulasan.id}`);
    const k = (await kartu())[0];
    const foto = within(k).getByRole('link', { name: 'Foto ulasan 1 dari 1 (membuka tab baru)' });
    expect(foto).toHaveAttribute('href', expect.stringContaining(`/foto/${ulasan.foto[0]}`));
    expect(foto).toHaveAttribute('target', '_blank');
  });

  it('login: Membantu langsung berubah, bisa dibatalkan; tersimpan di server', async () => {
    const user = userEvent.setup();
    const pengguna = await masukUserUji();
    const awal = (await harapan(1)).find((u) => !u.saya.milik_saya && !u.saya.membantu);
    tampilkanRute(ruteUser, '/kantor-pos/1');

    const k = (await kartu()).find((x) => x.id === `ulasan-${awal.id}`);
    const tombol = within(k).getByRole('button', { name: `Membantu (${awal.jumlah_membantu})` });
    expect(tombol).toHaveAttribute('aria-pressed', 'false');
    expect(within(k).getByRole('button', { name: 'Laporkan' })).toBeDisabled();

    await user.click(tombol);
    await waitFor(() => expect(tombol).toHaveAttribute('aria-pressed', 'true'));
    expect(tombol).toHaveTextContent(`Membantu (${awal.jumlah_membantu + 1})`);
    await waitFor(() => expect(tombol).not.toHaveAttribute('aria-busy'));
    const server = () =>
      db()
        .ulasan.find((u) => u.id === awal.id)
        .membantu.has(pengguna.id);
    expect(server()).toBe(true);

    await user.click(tombol);
    await waitFor(() => expect(tombol).not.toHaveAttribute('aria-busy'));
    expect(tombol).toHaveTextContent(`Membantu (${awal.jumlah_membantu})`);
    expect(server()).toBe(false);
  });

  it('login: Membantu gagal (ulasan sudah tidak ada) → kembali seperti semula', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const awal = (await harapan(1)).find((u) => !u.saya.milik_saya && !u.saya.membantu);
    tampilkanRute(ruteUser, '/kantor-pos/1');

    const k = (await kartu()).find((x) => x.id === `ulasan-${awal.id}`);
    const tombol = within(k).getByRole('button', { name: `Membantu (${awal.jumlah_membantu})` });
    db().ulasan.find((u) => u.id === awal.id).hilang_pada = new Date().toISOString();

    await user.click(tombol);
    await waitFor(() => expect(tombol).toHaveAttribute('aria-pressed', 'false'));
    expect(tombol).toHaveTextContent(`Membantu (${awal.jumlah_membantu})`);
  });

  it('kantor pos tanpa ulasan: "Belum ada ulasan"', async () => {
    db().ulasan = db().ulasan.filter((u) => u.kantor_id !== 6);
    tampilkanRute(ruteUser, '/kantor-pos/6');
    const sekitar = await bagian();
    expect(await within(sekitar).findByText('Belum ada ulasan')).toBeInTheDocument();
    expect(within(sekitar).queryByRole('button', { name: 'Hapus saringan' })).toBeNull();
  });
});

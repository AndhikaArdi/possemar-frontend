import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import * as analitik from '@apis/admin/analitik';
import { warnaJumlah, warnaPersenNegatif, warnaSkorData, WARNA_DATA } from '@helpers/warnaData';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.7: kriteria "selesai bila" (ukuran PA-04, klik sel heatmap, urut kolom, bandingkan
// maks. 3, pin kantor pos; semua di URL). Tata letak panel dan grafik dicek lewat tangkapan layar.

vi.hoisted(() => {
  window.SVGSVGElement.prototype.createSVGRect = () => ({});
});

const GEOJSON = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/data/kecamatan-semarang.geojson'), 'utf8'),
);
const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const ALAMAT = '/dashboard-admin/wilayah';

beforeAll(() => muatHalamanAdmin(), 60_000);
beforeEach(() => {
  lupakanBatasKecamatan();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => GEOJSON }));
});
afterEach(() => vi.unstubAllGlobals());

const cari = (router) => Object.fromEntries(new URLSearchParams(router.state.location.search));
const wilayah = (kode) => document.querySelector(`path.wilayah-${kode}`);
const dataWilayah = async () => (await analitik.wilayah({})).data;

const buka = async (alamat = ALAMAT) => {
  await masukAdminUji('admin');
  const router = tampilkanRute(RUTE, alamat);
  await screen.findByRole('heading', { name: 'Heatmap kecamatan × aspek' }, LAZY);
  await waitFor(() => expect(wilayah('smg-01')).not.toBeNull(), LAZY);
  return router;
};

describe('Peta Wilayah admin', () => {
  it('ukuran pewarnaan (PA-04) di URL: warna peta dan legenda mengikuti ukuran', async () => {
    const user = userEvent.setup();
    const router = await buka();
    const data = await dataWilayah();
    const k1 = data.kecamatan.find((k) => k.kode === 'smg-01');
    const grup = screen.getByRole('group', { name: 'Ukuran warna peta' });
    expect(within(grup).getByRole('button', { name: 'Skor aspek' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const skor = k1.aspek.find((a) => a.aspek === 'pelayanan_petugas_staf').skor;
    expect(wilayah('smg-01')).toHaveAttribute('fill', warnaSkorData(skor));

    await user.click(within(grup).getByRole('button', { name: '% sebutan negatif' }));
    await waitFor(() => expect(cari(router).ukuran).toBe('negatif'));
    await waitFor(() =>
      expect(wilayah('smg-01')).toHaveAttribute(
        'fill',
        warnaPersenNegatif(k1.persen_negatif.nilai),
      ),
    );
    expect(screen.getByText(/lebih tinggi = lebih buruk/)).toBeInTheDocument();

    await user.click(within(grup).getByRole('button', { name: 'Jumlah ulasan' }));
    const maks = Math.max(...data.kecamatan.map((k) => k.jumlah_ulasan));
    await waitFor(() =>
      expect(wilayah('smg-01')).toHaveAttribute('fill', warnaJumlah(k1.jumlah_ulasan, maks)),
    );
    await waitFor(() => expect(cari(router).ukuran).toBe('jumlah'));
  });

  it('klik sel heatmap membuka panel kecamatan itu dengan aspek itu; Lihat ulasan negatif', async () => {
    const user = userEvent.setup();
    const router = await buka();
    await user.click(screen.getByRole('button', { name: /^Tembalang, Parkir:/ }));
    await waitFor(() =>
      expect(cari(router)).toMatchObject({ kecamatan: '15', aspek: 'fasilitas_parkir' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Kec. Tembalang' }, LAZY),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Lihat ulasan negatif' }));
    await waitFor(() => expect(router.state.location.pathname).toBe('/dashboard-admin/ulasan'));
    expect(cari(router)).toEqual({
      kecamatan: '15',
      aspek: 'fasilitas_parkir',
      sentimen: 'negative',
    });
  });

  it('urut kolom: klik judul kolom mengurutkan baris, data kurang di bawah, arah di URL', async () => {
    const user = userEvent.setup();
    const router = await buka();
    const data = await dataWilayah();
    const skor = (k) => {
      const s = k.aspek.find((a) => a.aspek === 'fasilitas_parkir');
      return s.n >= 5 ? s.skor : null;
    };
    const cukup = data.kecamatan.filter((k) => skor(k) !== null);
    const terendah = [...cukup].sort((a, b) => skor(a) - skor(b))[0].nama;
    const tertinggi = [...cukup].sort((a, b) => skor(b) - skor(a))[0].nama;
    const tabel = screen.getByRole('table', { name: /^Heatmap kecamatan × aspek/ });
    const barisPertama = () => within(tabel).getAllByRole('rowheader')[0].textContent;

    await user.click(within(tabel).getByRole('button', { name: 'Parkir' }));
    await waitFor(() => expect(cari(router).urut).toBe('fasilitas_parkir'));
    await waitFor(() =>
      expect(within(tabel).getByRole('columnheader', { name: /Parkir/ })).toHaveAttribute(
        'aria-sort',
        'ascending',
      ),
    );
    await waitFor(() => expect(barisPertama()).toBe(terendah));

    await user.click(within(tabel).getByRole('button', { name: 'Parkir' }));
    await waitFor(() => expect(cari(router).arah).toBe('turun'));
    await waitFor(() => expect(barisPertama()).toBe(tertinggi));
    const nama = within(tabel)
      .getAllByRole('rowheader')
      .map((r) => r.textContent);
    const kurang = data.kecamatan.filter((k) => skor(k) === null).map((k) => k.nama);
    expect(nama.slice(-kurang.length).sort()).toEqual(kurang.sort());
  });

  it('bandingkan maks. 3 kecamatan, tersimpan di URL ?banding=', async () => {
    const user = userEvent.setup();
    const router = await buka(`${ALAMAT}?banding=1,2&kecamatan=15`);
    const bagian = screen.getByRole('region', { name: 'Bandingkan kecamatan' });
    expect(
      within(bagian).getByRole('button', { name: /Hapus Kec. Banyumanik/ }),
    ).toBeInTheDocument();
    expect(within(bagian).getByRole('heading', { name: 'Parkir' })).toBeInTheDocument();

    await screen.findByRole('heading', { name: 'Kec. Tembalang' }, LAZY);
    await user.click(screen.getByRole('button', { name: 'Bandingkan' }));
    await waitFor(() => expect(cari(router).banding).toBe('1,2,15'));
    expect(await screen.findByRole('button', { name: 'Sudah dibandingkan' })).toBeDisabled();
    expect(within(bagian).getByLabelText('Tambah kecamatan untuk dibandingkan')).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Ngaliyan' }));
    await screen.findByRole('heading', { name: 'Kec. Ngaliyan' }, LAZY);
    expect(screen.getByRole('button', { name: 'Bandingkan (maks. 3)' })).toBeDisabled();

    await user.click(within(bagian).getByRole('button', { name: /Hapus Kec. Banyumanik/ }));
    await waitFor(() => expect(cari(router).banding).toBe('2,15'));
  });

  it('?banding= dengan lebih dari 3 kecamatan hanya memakai 3 pertama', async () => {
    await buka(`${ALAMAT}?banding=1,2,3,4`);
    const bagian = screen.getByRole('region', { name: 'Bandingkan kecamatan' });
    expect(within(bagian).getAllByRole('button', { name: /^Hapus Kec\./ })).toHaveLength(3);
  });

  it('pin kantor pos mati bawaan; nyala lewat URL dengan warna skor aspek terpilih', async () => {
    const user = userEvent.setup();
    const router = await buka(`${ALAMAT}?aspek=fasilitas_parkir`);
    expect(document.querySelectorAll('path.pin-kantor')).toHaveLength(0);

    await user.click(screen.getByRole('checkbox', { name: 'Tampilkan kantor pos' }));
    await waitFor(() => expect(cari(router).pin).toBe('1'));
    const kantor = (await analitik.kantor({ aspek: 'fasilitas_parkir' })).data.filter(
      (k) => k.kecamatan_id !== null,
    );
    await waitFor(() =>
      expect(document.querySelectorAll('path.pin-kantor')).toHaveLength(kantor.length),
    );
    const warna = [...document.querySelectorAll('path.pin-kantor')].map((p) =>
      p.getAttribute('fill'),
    );
    const harapan = kantor.map((k) =>
      k.skor_aspek.skor !== null && k.skor_aspek.n >= 5
        ? warnaSkorData(k.skor_aspek.skor)
        : WARNA_DATA.netral,
    );
    expect(warna.sort()).toEqual(harapan.sort());
  });
});

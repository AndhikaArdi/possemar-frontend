import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';
import ruteAdmin from '@routes/ruteAdmin';
import ruteUser from '@routes/ruteUser';
import { masukAdminUji, muatHalamanAdmin, tampilkanRute } from './bantuUji';

// Langkah 6.14: kriteria "selesai bila" (koordinat di luar Semarang memberi peringatan; 409 saat
// Perbarui Data berjalan, PA-14) dan logika penting: saringan/cari di layar, simpan hanya yang
// berubah (A-61 lalu A-64), validasi jam, laporan ditinjau setelah simpan, sembunyikan/munculkan.
// Tampilan dan peta dicek lewat tangkapan layar.

vi.hoisted(() => {
  window.SVGSVGElement.prototype.createSVGRect = () => ({});
});
vi.mock('sweetalert2', () => ({ default: { fire: async () => ({ isConfirmed: true }) } }));

const GEOJSON = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/data/kecamatan-semarang.geojson'), 'utf8'),
);
const RUTE = [...ruteUser, ruteAdmin];
const LAZY = { timeout: 10_000 };
const ALAMAT = '/dashboard-admin/data-kantor-pos';

beforeAll(() => muatHalamanAdmin(), 60_000);
beforeEach(() => {
  lupakanBatasKecamatan();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => GEOJSON }));
});
afterEach(() => vi.unstubAllGlobals());

const catatTulis = () => {
  const asli = klien.defaults.adapter;
  const catatan = [];
  const bungkus = async (config) => {
    if (config.method !== 'get') {
      catatan.push({
        method: config.method,
        url: config.url,
        badan: config.data ? JSON.parse(config.data) : null,
      });
    }
    return asli(config);
  };
  bungkus.db = asli.db;
  klien.defaults.adapter = bungkus;
  return { catatan, pulihkan: () => (klien.defaults.adapter = asli) };
};

const db = () => klien.defaults.adapter.db();
const cari = (router) => Object.fromEntries(new URLSearchParams(router.state.location.search));
const tabel = () => screen.getByRole('table', { name: 'Kantor pos dan target' });
const barisData = () => within(tabel()).getAllByRole('row').slice(1);

const buka = async (alamat = ALAMAT) => {
  await masukAdminUji('admin');
  const router = tampilkanRute(RUTE, alamat);
  await screen.findByRole('table', { name: 'Kantor pos dan target' }, LAZY);
  return router;
};
const panel = () => screen.getByRole('dialog', { name: /Kantor Pos/ });

describe('Kantor Pos & Target', () => {
  it('saringan cepat dan cari (nama atau Place ID) di layar dan di URL', async () => {
    const user = userEvent.setup();
    const router = await buka();
    const semua = db().kantor.length;
    const jamGagal = db().kantor.filter((k) => k.jam_operasional === null).length;
    await waitFor(() => expect(barisData()).toHaveLength(semua));
    await user.click(screen.getByRole('button', { name: `Jam gagal diparse · ${jamGagal}` }));
    await waitFor(() => expect(cari(router)).toEqual({ filter: 'jam_gagal' }));
    await waitFor(() => expect(barisData()).toHaveLength(jamGagal));
    barisData().forEach((b) => expect(b).toHaveTextContent('Gagal diparse'));

    await user.click(screen.getByRole('button', { name: /^Semua ·/ }));
    await waitFor(() => expect(cari(router)).toEqual({}));
    await user.type(
      screen.getByRole('searchbox', { name: 'Cari nama atau Place ID' }),
      '000000022',
    );
    await waitFor(() => expect(cari(router).q).toBe('000000022'));
    await waitFor(() => expect(barisData()).toHaveLength(1));
    expect(barisData()[0]).toHaveTextContent('Kantor Pos Contoh Pedurungan 4');
  });

  it('simpan hanya yang berubah: A-61 lalu A-64; jam salah ditolak tanpa request', async () => {
    const user = userEvent.setup();
    const k = db().kantor[0];
    const router = await buka(`${ALAMAT}?ubah=${k.id}`);
    const p = await screen.findByRole('dialog', { name: k.nama }, LAZY);
    const rekam = catatTulis();
    try {
      await user.selectOptions(within(p).getByRole('combobox', { name: 'Kecamatan' }), 'Candisari');
      await user.clear(within(p).getByRole('textbox', { name: 'Telepon' }));
      await user.type(within(p).getByRole('textbox', { name: 'Telepon' }), '(024) 555-0001');
      await user.clear(within(p).getByRole('textbox', { name: 'Jam tutup Senin' }));
      await user.type(within(p).getByRole('textbox', { name: 'Jam tutup Senin' }), '07.00');
      await user.click(within(p).getByRole('checkbox', { name: /^Aktif/ }));
      await user.click(within(p).getByRole('button', { name: 'Simpan perubahan' }));
      expect(within(p).getByText('Senin: jam tutup harus setelah jam buka.')).toBeInTheDocument();
      expect(rekam.catatan).toEqual([]);

      await user.clear(within(p).getByRole('textbox', { name: 'Jam tutup Senin' }));
      await user.type(within(p).getByRole('textbox', { name: 'Jam tutup Senin' }), '15.30');
      await user.click(within(p).getByRole('button', { name: 'Tambah rentang Sabtu' }));
      await user.type(
        within(p).getByRole('textbox', { name: 'Jam buka Sabtu rentang 2' }),
        '13.00',
      );
      await user.type(
        within(p).getByRole('textbox', { name: 'Jam tutup Sabtu rentang 2' }),
        '14.00',
      );
      fireEvent.click(within(p).getByRole('button', { name: 'Simpan perubahan' }));
      fireEvent.click(within(p).getByRole('button', { name: 'Simpan perubahan' }));
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
      expect(rekam.catatan.map((c) => `${c.method} ${c.url}`)).toEqual([
        `patch /admin/data-kantor-pos/${k.id}`,
        `patch /admin/target/${k.id}`,
      ]);
      expect(Object.keys(rekam.catatan[0].badan).sort()).toEqual([
        'jam_operasional',
        'kecamatan_id',
        'telepon',
      ]);
      expect(rekam.catatan[0].badan.jam_operasional.senin).toEqual([['08:00', '15:30']]);
      expect(rekam.catatan[0].badan.jam_operasional.sabtu).toEqual([
        ['08:00', '12:00'],
        ['13:00', '14:00'],
      ]);
      expect(rekam.catatan[1].badan).toEqual({ aktif: false });
    } finally {
      rekam.pulihkan();
    }
    expect(cari(router)).toEqual({});
  });

  it('koordinat di luar Semarang: peringatan; saran kecamatan dari titik bisa dipakai', async () => {
    const user = userEvent.setup();
    const k = db().kantor[0];
    await buka(`${ALAMAT}?ubah=${k.id}`);
    const p = await screen.findByRole('dialog', { name: k.nama }, LAZY);
    await user.selectOptions(within(p).getByRole('combobox', { name: 'Kecamatan' }), 'Tugu');
    expect(
      await within(p).findByText(/Saran dari titik koordinat: Banyumanik/),
    ).toBeInTheDocument();
    await user.click(within(p).getByRole('button', { name: 'Pakai saran' }));
    expect(within(p).getByRole('combobox', { name: 'Kecamatan' })).toHaveValue('1');
    expect(within(p).queryByText(/di luar batas Kota Semarang/)).toBeNull();

    fireEvent.change(within(p).getByRole('textbox', { name: 'Lintang' }), {
      target: { value: '-6.5' },
    });
    expect(within(p).getByRole('alert')).toHaveTextContent(
      'Titik ini di luar batas Kota Semarang. Periksa lagi sebelum menyimpan.',
    );
    fireEvent.change(within(p).getByRole('textbox', { name: 'Lintang' }), {
      target: { value: String(k.lat) },
    });
    expect(within(p).queryByText(/di luar batas Kota Semarang/)).toBeNull();
  });

  it('409 saat Perbarui Data berjalan (PA-14): pesan di panel, data tidak berubah', async () => {
    const user = userEvent.setup();
    const k = db().kantor[1];
    db().pekerjaan.unshift({
      id: 9999,
      jenis: 'perbarui_data',
      status: 'berjalan',
      tahap: 'scraping',
      mulai: new Date().toISOString(),
      selesai: null,
    });
    await buka(`${ALAMAT}?ubah=${k.id}`);
    const p = await screen.findByRole('dialog', { name: k.nama }, LAZY);
    const kecLama = k.kecamatan_id;
    await user.selectOptions(within(p).getByRole('combobox', { name: 'Kecamatan' }), 'Gunungpati');
    await user.click(within(p).getByRole('button', { name: 'Simpan perubahan' }));
    expect(await within(p).findByRole('alert')).toHaveTextContent(
      'Perbarui Data atau Tambah kantor pos sedang berjalan.',
    );
    expect(db().kantor.find((x) => x.id === k.id).kecamatan_id).toBe(kecLama);
    expect(panel()).toBeInTheDocument();
  });

  it('dari Moderasi (?laporan=): simpan menandai laporan data tempat sudah ditinjau', async () => {
    const user = userEvent.setup();
    const lap = db().laporanTempat.find((l) => !l.ditinjau_pada);
    const k = db().kantor.find((x) => x.id === lap.kantor_id);
    await buka(`${ALAMAT}?ubah=${k.id}&laporan=${lap.id}`);
    const p = await screen.findByRole('dialog', { name: k.nama }, LAZY);
    await user.clear(within(p).getByRole('textbox', { name: 'Telepon' }));
    await user.type(within(p).getByRole('textbox', { name: 'Telepon' }), '(024) 555-0002');
    await user.click(within(p).getByRole('button', { name: 'Simpan perubahan' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(db().laporanTempat.find((l) => l.id === lap.id).ditinjau_pada).not.toBeNull();
  });

  it('sembunyikan (jumlah ulasan dan favorit, alasan) lalu munculkan: target tetap nonaktif', async () => {
    const user = userEvent.setup();
    const k = db().kantor.find(
      (x) => !x.disembunyikan_pada && db().target.find((t) => t.kantor_id === x.id)?.aktif,
    );
    await buka();
    await user.click(screen.getByRole('button', { name: `Sembunyikan ${k.nama}` }));
    const dialog = screen.getByRole('dialog', { name: `Sembunyikan ${k.nama}?` });
    expect(within(dialog).getByText(/ulasan$/)).toBeInTheDocument();
    expect(within(dialog).getByText(/user$/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('radio', { name: 'Sudah tutup permanen' }));
    await user.click(within(dialog).getByRole('button', { name: 'Sembunyikan kantor pos' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    const baris = () => barisData().find((b) => b.textContent.includes(k.nama));
    await waitFor(() => expect(baris()).toHaveTextContent('Disembunyikan'));
    expect(baris()).toHaveTextContent('Nonaktif');

    await user.click(within(baris()).getByRole('button', { name: `Munculkan ${k.nama}` }));
    await waitFor(() => expect(baris()).toHaveTextContent('Tampil'));
    expect(baris()).toHaveTextContent('Nonaktif');
  });
});

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import * as publik from '@apis/publik';
import { pesanTerlaluSering } from '@helpers/batasFrekuensi';
import { beritahu } from '@helpers/notifikasi';
import { alamatMasuk } from '@helpers/tautan';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';
import ruteUser from '@routes/ruteUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

vi.hoisted(() => {
  window.SVGSVGElement.prototype.createSVGRect = () => ({});
});

const GEOJSON = JSON.parse(
  readFileSync(resolve(process.cwd(), 'public/data/kecamatan-semarang.geojson'), 'utf8'),
);

beforeEach(() => {
  lupakanBatasKecamatan();
  window.Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => GEOJSON }));
});

afterEach(() => {
  delete window.Element.prototype.scrollIntoView;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const db = () => klien.defaults.adapter.db();
const kartuUlasan = async (id) => {
  const bagian = await screen.findByRole('region', { name: 'Ulasan' });
  const semua = await within(bagian).findAllByRole('article');
  return semua.find((k) => k.id === `ulasan-${id}`);
};
const ulasanOrangLain = async (kantorId) =>
  (await publik.ulasanKantor(kantorId, { batas: 10 })).data.find((u) => !u.saya.milik_saya);
const kirimLaporan = (user, dialog) =>
  user.click(within(dialog).getByRole('button', { name: 'Kirim laporan' }));
const tombolTutup = (dialog) => within(dialog).getByText('Tutup', { selector: 'button' });

describe('Helper', () => {
  it('alamatMasuk: kembali ke halaman asal, kecuali dari Beranda', () => {
    expect(alamatMasuk({ pathname: '/' })).toBe('/masuk');
    expect(alamatMasuk({ pathname: '/', search: '?bagian=peta' })).toBe(
      '/masuk?kembali=%2F%3Fbagian%3Dpeta',
    );
    expect(alamatMasuk({ pathname: '/laporan-saran', search: '' })).toBe(
      '/masuk?kembali=%2Flaporan-saran',
    );
  });

  it('pesanTerlaluSering: angka sesuai batas per 24 jam', () => {
    expect(pesanTerlaluSering('ulasanBaru')).toBe(
      'Kamu sudah mencapai batas 10 ulasan baru dalam 24 jam. Coba lagi nanti.',
    );
    expect(pesanTerlaluSering('laporanUlasan')).toBe(
      'Kamu sudah mencapai batas 20 laporan ulasan dalam 24 jam. Coba lagi nanti.',
    );
    expect(pesanTerlaluSering('laporanTempat')).toBe(
      'Kamu sudah mencapai batas 10 laporan data tempat dalam 24 jam. Coba lagi nanti.',
    );
  });
});

describe('Gerbang login (tamu)', () => {
  it('form ulasan diburamkan dan tidak bisa dijangkau; judul dan Masuk / Daftar tetap aktif', async () => {
    tampilkanRute(ruteUser, '/kantor-pos/2?tulis=1');
    const bagian = await screen.findByRole('region', { name: 'Ulasan' });

    expect(within(bagian).getByRole('heading', { name: 'Tulis ulasan' })).toBeInTheDocument();
    const pesan = within(bagian).getByText('Masuk untuk menulis rating dan ulasan.');
    const buram = pesan.parentElement.previousElementSibling;
    expect(buram).toHaveAttribute('inert');
    expect(buram).toHaveAttribute('aria-hidden', 'true');
    expect(buram).toHaveClass('blur-[5px]');
    expect(within(buram).getByText('Kirim')).toBeInTheDocument();
    expect(buram.querySelector('a, button, input, textarea, select')).toBeNull();
    expect(within(bagian).queryByRole('textbox')).not.toBeInTheDocument();
    expect(within(bagian).getByRole('link', { name: 'Masuk / Daftar' })).toHaveAttribute(
      'href',
      '/masuk?kembali=%2Fkantor-pos%2F2%3Ftulis%3D1',
    );
  });

  it('Laporkan data tempat: nonaktif dengan catatan dan tautan Masuk', async () => {
    tampilkanRute(ruteUser, '/kantor-pos/2');
    const laporkan = await screen.findByRole('button', { name: 'Laporkan data tempat' });
    expect(laporkan).toBeDisabled();
    expect(laporkan).toHaveAccessibleDescription('Masuk untuk melaporkan data yang salah.');
    expect(within(laporkan.closest('p')).getByRole('link', { name: 'Masuk' })).toHaveAttribute(
      'href',
      '/masuk?kembali=%2Fkantor-pos%2F2',
    );
  });
});

describe('Dialog Laporkan', () => {
  it('data tempat: jenis wajib, keterangan maks. 500, lalu terkirim', async () => {
    const user = userEvent.setup();
    const berhasil = vi.spyOn(beritahu, 'berhasil');
    await masukUserUji();
    const kantor = db().kantor.find((k) => k.id === 1);
    tampilkanRute(ruteUser, '/kantor-pos/1');

    const tombol = await screen.findByRole('button', { name: 'Laporkan data tempat' });
    expect(tombol).toBeEnabled();
    expect(within(tombol.closest('p')).queryByRole('link')).not.toBeInTheDocument();
    await user.click(tombol);
    const dialog = await screen.findByRole('dialog', { name: 'Laporkan data tempat' });
    expect(within(dialog).getByText(kantor.nama)).toBeInTheDocument();
    expect(within(dialog).getAllByRole('radio')).toHaveLength(3);

    const jumlahAwal = db().laporanTempat.length;
    await kirimLaporan(user, dialog);
    expect(within(dialog).getByText('Pilih jenis laporan.')).toBeInTheDocument();

    await user.click(within(dialog).getByLabelText('Titik lokasi di peta salah'));
    const isian = within(dialog).getByLabelText('Keterangan (boleh kosong)');
    await user.click(isian);
    await user.paste('x'.repeat(501));
    expect(within(dialog).getByText('501/500 karakter')).toBeInTheDocument();
    await kirimLaporan(user, dialog);
    expect(within(dialog).getByText('Maksimal 500 karakter.')).toBeInTheDocument();
    expect(db().laporanTempat).toHaveLength(jumlahAwal);

    await user.clear(isian);
    await user.type(isian, 'Pin bergeser ke utara.');
    await kirimLaporan(user, dialog);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(berhasil).toHaveBeenCalledWith('Terima kasih, laporan terkirim.');
    expect(db().laporanTempat.at(-1)).toMatchObject({
      pengguna_id: 7,
      kantor_id: 1,
      jenis: 'titik_lokasi',
      isi: 'Pin bergeser ke utara.',
    });
    expect(tombol).toHaveFocus();
  });

  it('ulasan: alasan wajib, terkirim, tombol menjadi "Dilaporkan"', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const sasaran = await ulasanOrangLain(1);
    tampilkanRute(ruteUser, '/kantor-pos/1');

    const k = await kartuUlasan(sasaran.id);
    await user.click(within(k).getByRole('button', { name: 'Laporkan' }));
    const dialog = await screen.findByRole('dialog', { name: 'Laporkan ulasan' });
    expect(within(dialog).getByText(sasaran.penulis.nama)).toBeInTheDocument();
    expect(within(dialog).getAllByRole('radio')).toHaveLength(4);
    expect(within(dialog).queryByRole('textbox')).not.toBeInTheDocument();

    await kirimLaporan(user, dialog);
    expect(within(dialog).getByText('Pilih alasan laporan.')).toBeInTheDocument();
    await user.click(within(dialog).getByLabelText('Spam atau promosi'));
    await kirimLaporan(user, dialog);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(within(k).getByRole('button', { name: 'Dilaporkan' })).toBeDisabled();
    expect(db().laporanUlasan.at(-1)).toMatchObject({
      pengguna_id: 7,
      review_id: sasaran.id,
      alasan: 'spam_promosi',
    });
  });

  it('409: ulasan sudah pernah dilaporkan → pesan yang benar, hanya Tutup', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const sasaran = await ulasanOrangLain(1);
    db().laporanUlasan.push({
      id: 9999,
      pengguna_id: 7,
      review_id: sasaran.id,
      alasan: 'kata_kasar',
      dibuat_pada: '2020-01-01T00:00:00+07:00',
    });
    tampilkanRute(ruteUser, '/kantor-pos/1');

    const k = await kartuUlasan(sasaran.id);
    await user.click(within(k).getByRole('button', { name: 'Laporkan' }));
    const dialog = await screen.findByRole('dialog', { name: 'Laporkan ulasan' });
    await user.click(within(dialog).getByLabelText('Ulasan salah tempat'));
    await kirimLaporan(user, dialog);

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Kamu sudah melaporkan ulasan ini.',
    );
    expect(within(dialog).queryByRole('button', { name: 'Kirim laporan' })).not.toBeInTheDocument();
    expect(within(dialog).getByLabelText('Ulasan salah tempat')).toBeDisabled();
    await waitFor(() => expect(tombolTutup(dialog)).toHaveFocus());

    await user.click(tombolTutup(dialog));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(within(k).getByRole('button', { name: 'Dilaporkan' })).toBeDisabled();
    expect(
      db().laporanUlasan.filter((l) => l.pengguna_id === 7 && l.review_id === sasaran.id),
    ).toHaveLength(1);
  });

  it('429: batas laporan ulasan dan laporan data tempat tampil dengan angkanya', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const sasaran = await ulasanOrangLain(1);
    db().terlaluSering = true;
    tampilkanRute(ruteUser, '/kantor-pos/1');

    const k = await kartuUlasan(sasaran.id);
    await user.click(within(k).getByRole('button', { name: 'Laporkan' }));
    let dialog = await screen.findByRole('dialog', { name: 'Laporkan ulasan' });
    await user.click(within(dialog).getByLabelText('Foto tidak pantas'));
    await kirimLaporan(user, dialog);
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Kamu sudah mencapai batas 20 laporan ulasan dalam 24 jam. Coba lagi nanti.',
    );
    await user.click(tombolTutup(dialog));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(within(k).getByRole('button', { name: 'Laporkan' })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: 'Laporkan data tempat' }));
    dialog = await screen.findByRole('dialog', { name: 'Laporkan data tempat' });
    await user.click(within(dialog).getByLabelText('Jam operasional salah'));
    await kirimLaporan(user, dialog);
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Kamu sudah mencapai batas 10 laporan data tempat dalam 24 jam. Coba lagi nanti.',
    );
    expect(within(dialog).getByLabelText('Keterangan (boleh kosong)')).toBeDisabled();
  });

  it('Esc atau Batal menutup dialog tanpa mengirim; fokus kembali ke tombol Laporkan', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    const sasaran = await ulasanOrangLain(1);
    tampilkanRute(ruteUser, '/kantor-pos/1');
    const jumlahAwal = db().laporanUlasan.length;

    const k = await kartuUlasan(sasaran.id);
    const laporkan = within(k).getByRole('button', { name: 'Laporkan' });
    await user.click(laporkan);
    let dialog = await screen.findByRole('dialog', { name: 'Laporkan ulasan' });
    await user.click(within(dialog).getByLabelText('Spam atau promosi'));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(laporkan).toHaveFocus();

    await user.click(laporkan);
    dialog = await screen.findByRole('dialog', { name: 'Laporkan ulasan' });
    expect(within(dialog).getByLabelText('Spam atau promosi')).not.toBeChecked();
    await user.click(within(dialog).getByRole('button', { name: 'Batal' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(db().laporanUlasan).toHaveLength(jumlahAwal);
  });

  it('429 saat menulis ulasan baru: teks batas ulasan', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    db().terlaluSering = true;
    tampilkanRute(ruteUser, '/kantor-pos/2');
    const form = await screen.findByRole('form', { name: 'Tulis ulasan' });
    await user.click(within(form).getByLabelText('5 bintang'));
    await user.click(within(form).getByRole('button', { name: 'Kirim' }));
    expect(
      await within(form).findByText(
        'Kamu sudah mencapai batas 10 ulasan baru dalam 24 jam. Coba lagi nanti.',
      ),
    ).toBeInTheDocument();
  });
});

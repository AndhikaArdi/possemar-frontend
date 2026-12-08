import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';
import ruteUser from '@routes/ruteUser';
import { useSesiUserStore } from '@stores/sesiUser';
import { tampilkanRute } from './bantuUji';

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

describe('Alur user lengkap', () => {
  it(
    'tamu memilih kantor pos → masuk → menulis ulasan → Ulasan saya → keluar; konsol bersih',
    { timeout: 30_000 },
    async () => {
      const galat = vi.spyOn(console, 'error');
      const peringatan = vi.spyOn(console, 'warn');
      const user = userEvent.setup();
      const router = tampilkanRute(ruteUser, '/lets-review');

      // 1. Tamu: Let's Review → kartu kantor pos yang belum diulas Budi → dialog Masuk
      await waitFor(() => expect(screen.getAllByRole('article').length).toBeGreaterThan(0));
      const sudah = new Set(
        db()
          .ulasan.filter((u) => u.pengguna_id === 7)
          .map((u) => u.kantor_id),
      );
      const kartu = screen.getAllByRole('article').find((k) => {
        const nama = within(k).getByRole('heading', { level: 2 }).textContent;
        return !sudah.has(db().kantor.find((x) => x.nama === nama).id);
      });
      const nama = within(kartu).getByRole('heading', { level: 2 }).textContent;
      const kantorId = db().kantor.find((x) => x.nama === nama).id;
      await user.click(within(kartu).getByRole('button', { name: `Tulis ulasan untuk ${nama}` }));
      const dialog = await screen.findByRole('dialog', { name: 'Masuk untuk menulis ulasan' });
      await user.click(within(dialog).getByRole('link', { name: 'Masuk / Daftar' }));

      // 2. Masuk → kembali ke form ulasan kantor pos itu
      const formMasuk = await screen.findByRole('form', { name: 'Masuk' });
      await user.type(within(formMasuk).getByLabelText('Email'), 'budi@example.com');
      await user.type(within(formMasuk).getByLabelText('Kata sandi'), 'contoh123');
      await user.click(within(formMasuk).getByRole('button', { name: 'Masuk' }));
      await waitFor(() => expect(router.state.location.pathname).toBe(`/kantor-pos/${kantorId}`));
      expect(useSesiUserStore.getState().status).toBe('login');

      // 3. Tulis ulasan
      const formTulis = await screen.findByRole('form', { name: 'Tulis ulasan' });
      await user.click(within(formTulis).getByLabelText('5 bintang'));
      await user.type(
        within(formTulis).getByLabelText('Ulasan (boleh kosong)'),
        'Antrean cepat, petugas sigap.',
      );
      await user.click(within(formTulis).getByRole('button', { name: 'Kirim' }));
      expect(await screen.findByRole('heading', { name: 'Ulasanmu' })).toBeInTheDocument();

      // 4. Profil → Ulasan saya memuat ulasan baru
      await act(() => router.navigate('/profil/ulasan'));
      expect(await screen.findByText('Antrean cepat, petugas sigap.')).toBeInTheDocument();
      expect(screen.getAllByText(nama).length).toBeGreaterThan(0);

      // 5. Keluar → Beranda sebagai tamu
      await user.click(screen.getAllByRole('button', { name: 'Keluar' })[0]);
      await waitFor(() => expect(router.state.location.pathname).toBe('/'));
      expect(useSesiUserStore.getState().status).toBe('tamu');

      expect(galat.mock.calls).toEqual([]);
      expect(peringatan.mock.calls).toEqual([]);
    },
  );
});

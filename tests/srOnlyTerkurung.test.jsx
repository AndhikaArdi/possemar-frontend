import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import klien from '@apis/client';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';
import ruteUser from '@routes/ruteUser';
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
});

const POSISI = /(^|[\s:])(relative|absolute|fixed|sticky)(\s|$)/;
const BERGULIR = /(^|[\s:])overflow(-[xy])?-(auto|scroll)(\s|$)/;

// Teks sr-only memakai position: absolute. Di dalam wadah bergulir, harus ada leluhur berposisi
// sebelum (atau pada) wadah itu. Bila tidak, teks di baris yang tergulir keluar tampilan
// ikut memanjangkan halaman (ruang kosong di bawah footer). Hasil: teks sr-only yang lolos.
const srOnlyLolos = () =>
  [...document.querySelectorAll('.sr-only')].filter((el) => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const kelas = p.getAttribute('class') ?? '';
      if (POSISI.test(kelas)) return false;
      if (BERGULIR.test(kelas)) return true;
    }
    return false;
  });

describe('Teks sr-only terkurung di wadah bergulir', () => {
  it('Hasil Pencarian tanpa filter (semua kantor pos di daftar)', async () => {
    tampilkanRute(ruteUser, '/cari');
    const daftar = await screen.findByRole('region', { name: 'Daftar hasil' });
    const jumlah = klien.defaults.adapter.db().kantor.filter((k) => !k.disembunyikan_pada).length;
    await waitFor(() => expect(within(daftar).getAllByRole('article')).toHaveLength(jumlah));
    expect(daftar.querySelectorAll('.sr-only').length).toBeGreaterThan(0);

    expect(srOnlyLolos().map((el) => el.textContent)).toEqual([]);
  });

  it('Beranda (deretan kartu yang digeser ke samping)', async () => {
    tampilkanRute(ruteUser, '/');
    await waitFor(() => expect(screen.getAllByRole('article').length).toBeGreaterThan(0));

    expect(srOnlyLolos().map((el) => el.textContent)).toEqual([]);
  });
});

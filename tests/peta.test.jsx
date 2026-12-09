import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { createRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PetaLeaflet from '@components/PetaLeaflet';
import { KECAMATAN, cariKecamatanKode } from '@data/kecamatan';
import { BATAS_SEMARANG, TOKEN_WARNA_PETA, WARNA_PETA, warnaSkalaUser } from '@helpers/warnaPeta';
import { lupakanBatasKecamatan } from '@hooks/useBatasKecamatan';

vi.hoisted(() => {
  window.SVGSVGElement.prototype.createSVGRect = () => ({});
});

const baca = (path) => readFileSync(resolve(process.cwd(), path), 'utf8');
const GEOJSON = JSON.parse(baca('public/data/kecamatan-semarang.geojson'));

const wilayah = (kode) => document.querySelector(`path.wilayah-${kode}`);

const lapisanKode = (peta, kode) => {
  let hasil;
  peta.eachLayer((l) => {
    if (l.feature?.properties.kode === kode) hasil = l;
  });
  return hasil;
};

beforeEach(() => {
  lupakanBatasKecamatan();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('GeoJSON kecamatan (public/data, P-04)', () => {
  it('16 fitur; 16 kode di GeoJSON = 16 kode di data/kecamatan.js, nama sama', () => {
    expect(GEOJSON.type).toBe('FeatureCollection');
    expect(GEOJSON.features).toHaveLength(16);
    const kode = GEOJSON.features.map((f) => f.properties.kode);
    expect(new Set(kode)).toEqual(new Set(KECAMATAN.map((k) => k.kode)));
    for (const f of GEOJSON.features) {
      expect(Object.keys(f.properties).sort()).toEqual(['kode', 'nama']);
      expect(f.properties.nama).toBe(cariKecamatanKode(f.properties.kode).nama);
      expect(['Polygon', 'MultiPolygon']).toContain(f.geometry.type);
    }
  });
});

describe('warna peta = token index.css', () => {
  it.each(Object.keys(WARNA_PETA))('%s sama dengan tokennya', (nama) => {
    const css = baca('src/styles/index.css');
    const cocok = css.match(
      new RegExp(`--color-${TOKEN_WARNA_PETA[nama]}:\\s*(#[0-9a-f]{6})`, 'i'),
    );
    expect(cocok?.[1].toLowerCase()).toBe(WARNA_PETA[nama]);
  });
});

describe('warnaSkalaUser (krem -> sogan)', () => {
  it('terendah krem, tertinggi sogan, null = Data kurang, satu nilai = tengah', () => {
    expect(warnaSkalaUser(2, 2, 4)).toBe(WARNA_PETA.skalaRendah);
    expect(warnaSkalaUser(4, 2, 4)).toBe(WARNA_PETA.skalaTinggi);
    expect(warnaSkalaUser(null, 2, 4)).toBeNull();
    expect(warnaSkalaUser(3, 3, 3)).toBe(warnaSkalaUser(3, 2, 4));
  });
});

describe('PetaLeaflet', () => {
  it('16 poligon tampil dan atribusi OpenStreetMap ada', () => {
    render(<PetaLeaflet batas={GEOJSON} />);
    expect(
      screen.getByRole('region', { name: 'Peta kecamatan Kota Semarang' }),
    ).toBeInTheDocument();
    expect(document.querySelectorAll('path.wilayah')).toHaveLength(16);
    expect(screen.getByRole('link', { name: 'OpenStreetMap' })).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/copyright',
    );
  });

  it('isi 65% bergaris sogan 1 px; null berpola; terpilih isi pekat + garis sogan utuh 4 px', () => {
    const warna = (kode) => (kode === 'smg-03' ? null : '#a9743f');
    const { rerender } = render(<PetaLeaflet batas={GEOJSON} warna={warna} terpilih="smg-15" />);
    expect(wilayah('smg-01')).toHaveAttribute('fill', '#a9743f');
    expect(wilayah('smg-01')).toHaveAttribute('fill-opacity', '0.65');
    expect(wilayah('smg-01')).toHaveAttribute('stroke', WARNA_PETA.garis);
    expect(wilayah('smg-01')).toHaveAttribute('stroke-width', '1');
    expect(wilayah('smg-03').getAttribute('fill')).toMatch(/^url\(#data-kurang-/);
    expect(wilayah('smg-15')).toHaveAttribute('stroke', WARNA_PETA.terpilih);
    expect(wilayah('smg-15')).toHaveAttribute('stroke-width', '4');
    expect(wilayah('smg-15')).toHaveAttribute('fill-opacity', '1');
    expect(wilayah('smg-15')).not.toHaveAttribute('stroke-dasharray');

    rerender(<PetaLeaflet batas={GEOJSON} warna={warna} terpilih="smg-01" />);
    expect(wilayah('smg-01')).toHaveAttribute('stroke-width', '4');
    expect(wilayah('smg-15')).toHaveAttribute('stroke-width', '1');
    expect(wilayah('smg-15')).toHaveAttribute('fill-opacity', '0.65');
  });

  it('sorot: isi pekat + garis putih 2 px, pulih saat kursor pergi; wilayah terpilih hanya menebal', () => {
    const ref = createRef();
    render(<PetaLeaflet batas={GEOJSON} terpilih="smg-15" ref={ref} />);
    const lain = lapisanKode(ref.current, 'smg-09');

    act(() => lain.fire('mouseover', {}, true));
    expect(wilayah('smg-09')).toHaveAttribute('stroke', WARNA_PETA.sorot);
    expect(wilayah('smg-09')).toHaveAttribute('stroke-width', '2');
    expect(wilayah('smg-09')).toHaveAttribute('fill-opacity', '1');
    act(() => lain.fire('mouseout', {}, true));
    expect(wilayah('smg-09')).toHaveAttribute('stroke', WARNA_PETA.garis);
    expect(wilayah('smg-09')).toHaveAttribute('stroke-width', '1');
    expect(wilayah('smg-09')).toHaveAttribute('fill-opacity', '0.65');

    act(() => lapisanKode(ref.current, 'smg-15').fire('mouseover', {}, true));
    expect(wilayah('smg-15')).toHaveAttribute('stroke', WARNA_PETA.terpilih);
    expect(wilayah('smg-15')).toHaveAttribute('stroke-width', '5');
  });

  it('nama 16 kecamatan tampil tetap; luar kota diredupkan; geser dibatasi sekitar kota', () => {
    const ref = createRef();
    render(<PetaLeaflet batas={GEOJSON} ref={ref} />);
    const label = [...document.querySelectorAll('.leaflet-tooltip.label-kecamatan')];
    expect(label).toHaveLength(16);
    expect(label.map((l) => l.textContent)).toContain('Tembalang');

    const redup = document.querySelector('path.redup-luar-kota');
    expect(redup).toHaveAttribute('fill', WARNA_PETA.redup);
    expect(redup).toHaveAttribute('fill-opacity', '0.35');
    expect(redup).not.toHaveClass('leaflet-interactive');
    expect(ref.current.options.maxBounds.contains(BATAS_SEMARANG)).toBe(true);
  });

  it('klik wilayah memanggil onPilih dengan kode', () => {
    const onPilih = vi.fn();
    const ref = createRef();
    render(<PetaLeaflet batas={GEOJSON} onPilih={onPilih} ref={ref} />);
    let lapisan;
    ref.current.eachLayer((l) => {
      if (l.feature?.properties.kode === 'smg-09') lapisan = l;
    });
    act(() => lapisan.fire('click', {}, true));
    expect(onPilih).toHaveBeenCalledWith('smg-09');
  });

  it('mode bening: isi transparan, sorot hanya garis; terpilih = satu garis putus-putus, lainnya gelap', () => {
    const onPilih = vi.fn();
    const ref = createRef();
    const props = { batas: GEOJSON, mode: 'bening', labelNama: false, onPilih, ref };
    const { rerender } = render(<PetaLeaflet {...props} />);
    expect(document.querySelectorAll('path.wilayah')).toHaveLength(16);
    expect(wilayah('smg-01')).toHaveAttribute('fill-opacity', '0');
    expect(wilayah('smg-01')).toHaveAttribute('stroke-width', '1');
    expect(document.querySelector('path.redup-luar-kota')).toHaveAttribute('fill-opacity', '0.5');

    const lain = lapisanKode(ref.current, 'smg-09');
    act(() => lain.fire('mouseover', {}, true));
    expect(wilayah('smg-09')).toHaveAttribute('stroke', WARNA_PETA.sorot);
    expect(wilayah('smg-09')).toHaveAttribute('fill-opacity', '0');
    act(() => lain.fire('click', {}, true));
    expect(onPilih).toHaveBeenCalledWith('smg-09');

    rerender(<PetaLeaflet {...props} terpilih="smg-15" />);
    expect(document.querySelectorAll('path.wilayah')).toHaveLength(1);
    expect(wilayah('smg-15')).toHaveClass('wilayah-terpilih');
    expect(wilayah('smg-15')).not.toHaveClass('leaflet-interactive');
    expect(wilayah('smg-15')).toHaveAttribute('stroke', WARNA_PETA.terpilih);
    expect(wilayah('smg-15')).toHaveAttribute('stroke-width', '3');
    expect(wilayah('smg-15')).toHaveAttribute('stroke-dasharray', '10 6');
    expect(wilayah('smg-15')).toHaveAttribute('fill', 'none');
  });

  it('roda mouse tidak memperbesar sebelum peta difokuskan; aktif saat fokus, mati saat blur', () => {
    const ref = createRef();
    const { container } = render(<PetaLeaflet batas={GEOJSON} ref={ref} />);
    const peta = ref.current;
    const wadah = container.querySelector('.leaflet-container');
    const zoomAwal = peta.getZoom();

    expect(peta.scrollWheelZoom.enabled()).toBe(false);
    fireEvent.wheel(wadah, { deltaY: -240 });
    expect(peta.getZoom()).toBe(zoomAwal);

    fireEvent.focus(wadah);
    expect(peta.scrollWheelZoom.enabled()).toBe(true);
    fireEvent.blur(wadah);
    expect(peta.scrollWheelZoom.enabled()).toBe(false);
  });

  it('tanpa prop batas: memuat GeoJSON dari public/data, galat bisa dicoba lagi', async () => {
    const user = userEvent.setup();
    const ambil = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: true, json: async () => GEOJSON });
    vi.stubGlobal('fetch', ambil);

    render(<PetaLeaflet />);
    expect(screen.getByText('Memuat peta')).toBeInTheDocument();
    expect(await screen.findByText('Peta belum bisa dimuat.')).toBeInTheDocument();
    expect(ambil).toHaveBeenCalledWith(expect.stringMatching(/data\/kecamatan-semarang\.geojson$/));

    await user.click(screen.getByRole('button', { name: 'Coba lagi' }));
    await screen.findByRole('region', { name: 'Peta kecamatan Kota Semarang' });
    expect(document.querySelectorAll('path.wilayah')).toHaveLength(16);
    expect(ambil).toHaveBeenCalledTimes(2);
  });
});

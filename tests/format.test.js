import { describe, expect, it } from 'vitest';
import { urlFoto } from '@helpers/avatar';
import { potongTeks, tanggalPanjang, tanggalPendek, waktuRelatif } from '@helpers/format';
import { pathInternal } from '@helpers/tautan';

const SEKARANG = new Date('2026-11-30T03:00:00Z');

describe('waktuRelatif (WIB)', () => {
  it.each([
    ['2026-11-30T02:59:30Z', 'baru saja'],
    ['2026-11-30T02:55:00Z', '5 menit lalu'],
    ['2026-11-30T01:00:00Z', '2 jam lalu'],
    ['2026-11-29T17:30:00Z', '9 jam lalu'], // 30 Nov 00.30 WIB: masih hari yang sama
    ['2026-11-29T16:30:00Z', 'kemarin'], // 29 Nov 23.30 WIB
    ['2026-11-27T03:00:00Z', '3 hari lalu'],
    ['2026-11-17T03:00:00Z', '17 Nov'],
    ['2025-11-17T03:00:00Z', '17 Nov 2025'],
  ])('%s -> %s', (iso, hasil) => {
    expect(waktuRelatif(iso, SEKARANG)).toBe(hasil);
  });

  it('tanggal tidak sah menghasilkan teks kosong', () => {
    expect(waktuRelatif('bukan tanggal', SEKARANG)).toBe('');
  });
});

describe('tanggalPanjang', () => {
  it('memakai nama bulan Indonesia dan zona WIB', () => {
    expect(tanggalPanjang('2026-11-27T20:00:00Z')).toBe('28 November 2026');
  });
});

describe('tanggalPendek', () => {
  it('"12 Nov 2026" untuk bilah atas admin (WIB)', () => {
    expect(tanggalPendek('2026-11-11T18:00:00Z')).toBe('12 Nov 2026');
    expect(tanggalPendek('salah')).toBe('');
  });
});

describe('potongTeks', () => {
  it('nama lebih dari 16 karakter dipotong dengan "…"', () => {
    expect(potongTeks('Budi Santoso', 16)).toBe('Budi Santoso');
    expect(potongTeks('Raden Ayu Kusumawardhani', 16)).toBe('Raden Ayu Kusuma…');
  });

  it('tidak memotong huruf di tengah emoji', () => {
    expect(potongTeks('😀😀😀', 2)).toBe('😀😀…');
  });
});

describe('pathInternal', () => {
  it.each([
    ['/profil/pesan', '/profil/pesan'],
    ['//situs-lain.example', '/'],
    ['https://situs-lain.example', '/'],
    ['/\\situs-lain.example', '/'],
    [null, '/'],
  ])('%s -> %s', (masuk, hasil) => {
    expect(pathInternal(masuk)).toBe(hasil);
  });
});

describe('urlFoto (U-24)', () => {
  it('inisial -> null, unggahan/google -> url', () => {
    expect(urlFoto({ jenis: 'inisial', url: null, inisial: 'BS' })).toBeNull();
    expect(urlFoto({ jenis: 'google', url: 'https://contoh.invalid/f.jpg' })).toBe(
      'https://contoh.invalid/f.jpg',
    );
    expect(urlFoto(null)).toBeNull();
  });

  it('kecil memilih url_kecil; path unggahan tetap diawali /api/v1 bila VITE_API_URL kosong', () => {
    const foto = {
      jenis: 'unggahan',
      url: '/api/v1/foto-profil/7?v=1',
      url_kecil: '/api/v1/foto-profil/7?v=1&ukuran=kecil',
    };
    expect(urlFoto(foto)).toBe('/api/v1/foto-profil/7?v=1');
    expect(urlFoto(foto, { kecil: true })).toBe('/api/v1/foto-profil/7?v=1&ukuran=kecil');
    expect(
      urlFoto(
        { jenis: 'google', url: 'https://contoh.invalid/g.jpg', url_kecil: null },
        { kecil: true },
      ),
    ).toBe('https://contoh.invalid/g.jpg');
  });
});

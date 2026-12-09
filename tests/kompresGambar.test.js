import { describe, expect, it, vi } from 'vitest';
import { kecilkanFoto, namaJpg, ukuranMuat } from '@helpers/kompresGambar';

const blob = (kb) => new Blob([new Uint8Array(kb * 1024)], { type: 'image/jpeg' });

describe('kompres foto di browser', () => {
  it('sisi terpanjang dibatasi; gambar kecil tidak diperbesar', () => {
    expect(ukuranMuat(4000, 3000, 1280)).toEqual({ lebar: 1280, tinggi: 960 });
    expect(ukuranMuat(1000, 3000, 1280)).toEqual({ lebar: 427, tinggi: 1280 });
    expect(ukuranMuat(800, 600, 1280)).toEqual({ lebar: 800, tinggi: 600 });
  });

  it('nama berkas menjadi .jpg', () => {
    expect(namaJpg('foto.png')).toBe('foto.jpg');
    expect(namaJpg('a.b.webp')).toBe('a.b.jpg');
    expect(namaJpg('')).toBe('foto.jpg');
  });

  it('1280 px / 75% dulu; bila masih di atas 300 KB, kualitas diturunkan', async () => {
    const gambar = { width: 4000, height: 3000, close: vi.fn() };
    const tulis = vi.fn().mockResolvedValueOnce(blob(500)).mockResolvedValueOnce(blob(250));
    const asli = new File(['x'], 'IMG_0001.png', { type: 'image/png' });

    const hasil = await kecilkanFoto(asli, { baca: async () => gambar, tulis });
    expect(tulis.mock.calls.map((c) => c.slice(1))).toEqual([
      [1280, 960, 0.75],
      [1280, 960, 0.6],
    ]);
    expect(hasil).toBeInstanceOf(File);
    expect(hasil.name).toBe('IMG_0001.jpg');
    expect(hasil.type).toBe('image/jpeg');
    expect(hasil.size).toBe(250 * 1024);
    expect(gambar.close).toHaveBeenCalled();
  });

  it('tetap besar: ukuran juga diturunkan sampai langkah terakhir', async () => {
    const tulis = vi.fn().mockResolvedValue(blob(400));
    await kecilkanFoto(new File(['x'], 'besar.jpg', { type: 'image/jpeg' }), {
      baca: async () => ({ width: 3000, height: 3000 }),
      tulis,
    });
    expect(tulis.mock.calls.map((c) => c.slice(1))).toEqual([
      [1280, 1280, 0.75],
      [1280, 1280, 0.6],
      [1024, 1024, 0.6],
      [800, 800, 0.55],
    ]);
  });
});

import { describe, expect, it } from 'vitest';
import { ASPEK, cariAspek } from '@data/aspek';
import { KECAMATAN, cariKecamatan, cariKecamatanKode } from '@data/kecamatan';

describe('data/aspek', () => {
  it('10 aspek publik tanpa `lainnya`, urutan fitur_beranda.md 3', () => {
    expect(ASPEK.map((a) => a.kode)).toEqual([
      'pelayanan_petugas_staf',
      'waktu_tunggu_antrean',
      'pengiriman_kurir',
      'lokasi_aksesibilitas',
      'fasilitas_parkir',
      'lingkungan_gedung_fasilitas_fisik',
      'jam_operasional',
      'layanan_keuangan_nonlogistik',
      'layanan_kontak_pengaduan',
      'tarif_biaya_admin',
    ]);
  });

  it('setiap aspek punya label, labelPendek, dan judulTerbaik yang tidak kosong dan unik', () => {
    for (const bidang of ['label', 'labelPendek', 'judulTerbaik']) {
      const nilai = ASPEK.map((a) => a[bidang]);
      expect(nilai.every((n) => typeof n === 'string' && n.trim() !== '')).toBe(true);
      expect(new Set(nilai).size).toBe(ASPEK.length);
    }
  });

  it('cariAspek mengembalikan null untuk kode tak dikenal', () => {
    expect(cariAspek('fasilitas_parkir').label).toBe('Parkir');
    expect(cariAspek('lainnya')).toBeNull();
    expect(cariAspek('apa-saja')).toBeNull();
  });
});

describe('data/kecamatan', () => {
  it('16 kecamatan, kode smg-01 … smg-16 urut abjad nama (P-04)', () => {
    expect(KECAMATAN).toHaveLength(16);
    expect(KECAMATAN.map((k) => k.kode)).toEqual(
      Array.from({ length: 16 }, (_, i) => `smg-${String(i + 1).padStart(2, '0')}`),
    );
    const nama = KECAMATAN.map((k) => k.nama);
    expect(nama).toEqual([...nama].sort((a, b) => a.localeCompare(b, 'id')));
  });

  it('pencarian per id dan per kode', () => {
    expect(cariKecamatan(15).nama).toBe('Tembalang');
    expect(cariKecamatan('1').kode).toBe('smg-01');
    expect(cariKecamatanKode('smg-16').nama).toBe('Tugu');
    expect(cariKecamatan(99)).toBeNull();
  });

  it('data tidak bisa diubah tanpa sengaja', () => {
    expect(Object.isFrozen(KECAMATAN)).toBe(true);
    expect(Object.isFrozen(KECAMATAN[0])).toBe(true);
  });
});

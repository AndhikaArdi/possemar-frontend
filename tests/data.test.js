import { describe, expect, it } from 'vitest';
import { ASPEK, cariAspek } from '@data/aspek';
import { AKSARA_POSSEMAR } from '@data/aksaraJawa';
import { KECAMATAN, cariKecamatan, cariKecamatanKode } from '@data/kecamatan';
import { KONTAK, MEDIA_SOSIAL } from '@data/kanal';
import { LABEL_PERAN, MENU_ADMIN, menuAktif, menuUntukPeran, PERAN } from '@data/menuAdmin';
import { MENU_PROFIL } from '@data/menuProfil';
import { FILTER_BAWAAN, PERIODE, SUMBER } from '@data/periode';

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

  it('setiap aspek punya definisi dan cakupan dari daftar_11_aspek.md', () => {
    for (const a of ASPEK) {
      expect(a.definisi).toMatch(/^[a-z].*\.$/);
      expect(a.cakupan).toMatch(/^[a-z].*\.$/);
    }
    expect(cariAspek('layanan_kontak_pengaduan').cakupan).toContain(
      'Keluhan fitur aplikasi tidak termasuk.',
    );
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

describe('data/kanal, aksaraJawa, menuProfil', () => {
  it('lima media sosial urutan fitur_footer.md 2.1, semua menuju rute 404 internal', () => {
    expect(MEDIA_SOSIAL.map((m) => m.nama)).toEqual([
      'Instagram',
      'WhatsApp',
      'X',
      'YouTube',
      'TikTok',
    ]);
    for (const m of MEDIA_SOSIAL) expect(m.ke).toMatch(/^\/kanal\/[a-z]+$/);
    expect(Object.isFrozen(MEDIA_SOSIAL[0])).toBe(true);
  });

  it('kontak memakai data contoh (example.com), nomor WhatsApp disamarkan', () => {
    expect(KONTAK.email.endsWith('@example.com')).toBe(true);
    expect(KONTAK.whatsapp.disamarkan).toContain('•');
  });

  it('aksara Jawa hanya berisi huruf blok Jawa (U+A980-U+A9DF)', () => {
    expect(AKSARA_POSSEMAR).toMatch(/^[\uA980-\uA9DF]+$/);
  });

  it('menu profil urutan fitur_profil_user.md 2, semua di bawah /profil', () => {
    expect(MENU_PROFIL.map((m) => m.label)).toEqual([
      'Profil',
      'Ulasan saya',
      'Favorit',
      'Lokasi tersimpan',
      'Notifikasi',
      'Pesan diterima',
      'Akun & keamanan',
    ]);
    expect(MENU_PROFIL.every((m) => m.ke.startsWith('/profil'))).toBe(true);
  });
});

describe('data/menuAdmin dan data/periode', () => {
  it('lima kelompok menu sisi_admin.md 5, semua tujuan di bawah /dashboard-admin', () => {
    expect(MENU_ADMIN.map((g) => g.judul)).toEqual([
      null,
      'Analisis',
      'Data',
      'Moderasi',
      'Pengaturan',
    ]);
    const semua = MENU_ADMIN.flatMap((g) => g.item);
    expect(semua.every((i) => i.ke.startsWith('/dashboard-admin'))).toBe(true);
    expect(semua.every((i) => i.peran.every((p) => PERAN.includes(p)))).toBe(true);
    expect(Object.keys(LABEL_PERAN)).toEqual([...PERAN]);
  });

  it('menuUntukPeran membuang kelompok kosong', () => {
    expect(menuUntukPeran('pemantau').map((g) => g.judul)).toEqual([null, 'Analisis', 'Data']);
    expect(menuUntukPeran('peran-lain')).toEqual([]);
  });

  it('menuAktif: Ringkasan persis, menu lain termasuk halaman turunan', () => {
    const [ringkasan] = MENU_ADMIN[0].item;
    const aspek = MENU_ADMIN[1].item.find((i) => i.kunci === 'aspek');
    expect(menuAktif(ringkasan, '/dashboard-admin')).toBe(true);
    expect(menuAktif(ringkasan, '/dashboard-admin/wilayah')).toBe(false);
    expect(menuAktif(aspek, '/dashboard-admin/aspek/jam_operasional')).toBe(true);
  });

  it('periode dan sumber mengikuti kontrak_api.md 3, bawaan 12 bulan dan semua', () => {
    expect(PERIODE.map((p) => p.nilai)).toEqual(['12b', '90h', '30h', 'semua']);
    expect(SUMBER.map((s) => s.nilai)).toEqual(['semua', 'google', 'web']);
    expect(FILTER_BAWAAN).toEqual({ periode: '12b', sumber: 'semua' });
  });
});

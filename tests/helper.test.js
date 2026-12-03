import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { describe, expect, it } from 'vitest';
import { BATAS, BATAS_BIAYA_USD, BATAS_FOTO, BATAS_FREKUENSI } from '@data/batas';
import { angka, desimal, kunciHariWib, persen, tanggalJam, usd } from '@helpers/format';
import { rasioKontras } from '@helpers/kontras';
import {
  bulanDalamRentang,
  labelBulan,
  labelRentang,
  rentangPeriode,
} from '@helpers/rentangPeriode';
import { bukaPadaHari, sedangBuka, statusBuka } from '@helpers/statusBuka';
import {
  bacaAngka,
  galatIsianServer,
  periksaBiayaUsd,
  periksaEmail,
  periksaFoto,
  periksaIsian,
  periksaKataSandi,
  periksaRating,
  periksaTeks,
  periksaUlangiKataSandi,
} from '@helpers/validasi';
import {
  TOKEN_WARNA_DATA,
  WARNA_DATA,
  teksDiAtas,
  warnaJumlah,
  warnaPersenNegatif,
  warnaSkorData,
} from '@helpers/warnaData';

const iso = (tanggal) => tanggal?.toISOString() ?? null;
const rentang = (periode, sekarang) => {
  const r = rentangPeriode(periode, new Date(sekarang));
  return [iso(r.dari), iso(r.sampai), iso(r.lalu?.dari), iso(r.lalu?.sampai)];
};

describe('format angka dan tanggal', () => {
  it('angka, desimal, persen, usd memakai format Indonesia', () => {
    expect(angka(1234567)).toBe('1.234.567');
    expect(desimal(4.25)).toBe('4,3');
    expect(persen(12.5)).toBe('13%');
    expect(persen(12.345, 1)).toBe('12,3%');
    expect(usd(1.5)).toBe('US$1,50');
  });

  it('nilai kosong atau bukan angka menjadi "–"', () => {
    expect([angka(null), desimal(undefined), persen('x'), usd(NaN)]).toEqual(['–', '–', '–', '–']);
  });

  it('tanggal dan jam di WIB', () => {
    expect(tanggalJam('2026-11-12T02:15:00Z')).toBe('12 Nov 2026, 09.15 WIB');
    expect(tanggalJam('bukan tanggal')).toBe('');
    // 30 Nov 17.30 UTC = 1 Des 00.30 WIB
    expect(kunciHariWib('2026-11-30T17:30:00Z')).toBe('2026-12-01');
    expect(kunciHariWib('2026-11-30T16:59:00Z')).toBe('2026-11-30');
  });
});

describe('rentangPeriode (batas hari Asia/Jakarta)', () => {
  it('30 hari termasuk hari ini, dihitung dari tengah malam WIB', () => {
    // 1 Des 00.30 WIB: hari ini sudah 1 Des, jadi mulai 2 Nov 00.00 WIB
    expect(rentang('30h', '2026-11-30T17:30:00Z')).toEqual([
      '2026-11-01T17:00:00.000Z',
      '2026-11-30T17:30:00.000Z',
      '2026-10-03T16:30:00.000Z',
      '2026-11-01T17:00:00.000Z',
    ]);
    // 30 Nov 23.59 WIB: hari ini masih 30 Nov, jadi mulai 1 Nov 00.00 WIB
    expect(rentang('30h', '2026-11-30T16:59:00Z')[0]).toBe('2026-10-31T17:00:00.000Z');
  });

  it('90 hari melewati pergantian bulan dan tahun', () => {
    expect(rentang('90h', '2026-03-01T03:00:00Z')[0]).toBe('2025-12-01T17:00:00.000Z');
  });

  it('12 bulan bergulir: tanggal yang sama tahun lalu, 29 Feb menjadi 28 Feb', () => {
    expect(rentang('12b', '2026-11-24T03:00:00Z')[0]).toBe('2025-11-23T17:00:00.000Z');
    expect(rentang('12b', '2024-02-29T03:00:00Z')[0]).toBe('2023-02-27T17:00:00.000Z');
    // 31 Mar 18.00 UTC = 1 Apr 01.00 WIB
    expect(rentang('12b', '2026-03-31T18:00:00Z')[0]).toBe('2025-03-31T17:00:00.000Z');
  });

  it('semua waktu tanpa awal dan tanpa periode lalu; nilai tak dikenal = 12 bulan', () => {
    expect(rentang('semua', '2026-11-24T03:00:00Z')).toEqual([
      null,
      '2026-11-24T03:00:00.000Z',
      null,
      null,
    ]);
    expect(rentang('1tahun', '2026-11-24T03:00:00Z')[0]).toBe('2025-11-23T17:00:00.000Z');
  });

  it('bulan tren: bulan pertama yang tidak penuh ditandai sebagian, lintas tahun', () => {
    expect(
      bulanDalamRentang(new Date('2025-11-23T17:00:00Z'), new Date('2026-02-10T03:00:00Z')),
    ).toEqual([
      { bulan: '2025-11', sebagian: true },
      { bulan: '2025-12', sebagian: false },
      { bulan: '2026-01', sebagian: false },
      { bulan: '2026-02', sebagian: false },
    ]);
    // 1 Des 00.00 WIB = 30 Nov 17.00 UTC: bulan Desember penuh
    expect(
      bulanDalamRentang(new Date('2025-11-30T17:00:00Z'), new Date('2026-01-01T03:00:00Z')),
    ).toEqual([
      { bulan: '2025-12', sebagian: false },
      { bulan: '2026-01', sebagian: false },
    ]);
  });

  it('label bulan dan rentang', () => {
    expect(labelBulan('2026-01')).toBe('Jan 2026');
    const sekarang = new Date('2026-11-24T03:00:00Z');
    expect(labelRentang(rentangPeriode('12b', sekarang))).toBe('24 Nov 2025 – 24 Nov 2026');
    expect(labelRentang(rentangPeriode('semua', sekarang))).toBe('Sampai 24 Nov 2026');
  });
});

describe('statusBuka (Asia/Jakarta)', () => {
  const JAM = {
    senin: [['08:00', '15:00']],
    selasa: [
      ['08:00', '12:00'],
      ['13:00', '15:00'],
    ],
    rabu: [['08:00', '15:00']],
    kamis: [['08:00', '15:00']],
    jumat: [['08:00', '11:00']],
    sabtu: [],
    minggu: [],
  };

  // 30 Nov 2026 = Senin
  it.each([
    ['2026-11-30T03:00:00Z', true, 'Buka sekarang · tutup 15.00'],
    ['2026-11-30T00:30:00Z', false, 'Tutup · buka 08.00'],
    ['2026-11-30T08:00:00Z', false, 'Tutup · buka besok 08.00'],
    ['2026-12-01T05:30:00Z', false, 'Tutup · buka 13.00'],
    ['2026-12-04T05:00:00Z', false, 'Tutup · buka Senin 08.00'],
    ['2026-11-29T16:59:00Z', false, 'Tutup · buka besok 08.00'],
  ])('%s → %s, "%s"', (sekarang, buka, teks) => {
    expect(statusBuka(JAM, new Date(sekarang))).toEqual({ buka, teks });
  });

  it('jam diterapkan di WIB, bukan zona server', () => {
    // Senin 07.30 UTC = 14.30 WIB (buka); Senin 08.30 UTC = 15.30 WIB (tutup)
    expect(sedangBuka(JAM, new Date('2026-11-30T07:30:00Z'))).toBe(true);
    expect(sedangBuka(JAM, new Date('2026-11-30T08:30:00Z'))).toBe(false);
  });

  it('24 jam, tutup terus, tidak diketahui', () => {
    const terus = Object.fromEntries(
      ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'].map((h) => [
        h,
        [['00:00', '24:00']],
      ]),
    );
    expect(statusBuka(terus, new Date('2026-11-30T03:00:00Z')).teks).toBe('Buka 24 jam');
    expect(statusBuka({ senin: [] }, new Date('2026-11-30T03:00:00Z'))).toEqual({
      buka: false,
      teks: 'Tutup',
    });
    expect(statusBuka(null)).toEqual({ buka: null, teks: null });
    expect(sedangBuka(null)).toBeNull();
  });

  it('rentang melewati tengah malam', () => {
    const malam = { sabtu: [['20:00', '02:00']] };
    // Minggu 01.00 WIB masih bagian dari Sabtu malam
    expect(statusBuka(malam, new Date('2026-11-28T18:00:00Z'))).toEqual({
      buka: true,
      teks: 'Buka sekarang · tutup 02.00',
    });
    // Senin 01.00 WIB
    expect(statusBuka(malam, new Date('2026-11-29T18:00:00Z')).teks).toBe(
      'Tutup · buka Sabtu 20.00',
    );
  });

  it('buka pada hari tertentu (filter pencarian)', () => {
    expect(bukaPadaHari(JAM, 'senin')).toBe(true);
    expect(bukaPadaHari(JAM, 'sabtu')).toBe(false);
    expect(bukaPadaHari(null, 'senin')).toBe(false);
  });
});

describe('warnaData', () => {
  it('sama dengan token warna di index.css', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/styles/index.css'), 'utf8');
    Object.entries(TOKEN_WARNA_DATA).forEach(([nama, token]) => {
      const cocok = css.match(new RegExp(`--color-${token}:\\s*(#[0-9a-fA-F]{6})`));
      expect(cocok?.[1].toLowerCase(), token).toBe(WARNA_DATA[nama]);
    });
  });

  it('skor: oranye terang di 0, krem di 50, biru di 100; null = data kurang', () => {
    expect(warnaSkorData(0)).toBe(WARNA_DATA.ujungNegatif);
    expect(warnaSkorData(50)).toBe(WARNA_DATA.tengah);
    expect(warnaSkorData(100)).toBe(WARNA_DATA.positif);
    expect(warnaSkorData(150)).toBe(WARNA_DATA.positif);
    expect(warnaSkorData(null)).toBeNull();
  });

  it('% negatif penuh di 60% ke atas; jumlah relatif terhadap nilai terbesar', () => {
    expect(warnaPersenNegatif(0)).toBe(WARNA_DATA.tengah);
    expect(warnaPersenNegatif(60)).toBe(WARNA_DATA.negatif);
    expect(warnaPersenNegatif(95)).toBe(WARNA_DATA.negatif);
    expect(warnaJumlah(0, 10)).toBe(WARNA_DATA.tengah);
    expect(warnaJumlah(10, 10)).toBe(WARNA_DATA.jumlah);
    expect(warnaJumlah(3, 0)).toBe(WARNA_DATA.tengah);
  });

  it('teks angka di atas skala skor terbaca (sisa di sekitar biru sedang di atas 4:1)', () => {
    for (let skor = 0; skor <= 100; skor += 1) {
      const latar = warnaSkorData(skor);
      const rasio = rasioKontras(teksDiAtas(latar), latar);
      expect(rasio, `skor ${skor}`).toBeGreaterThanOrEqual(skor >= 86 && skor <= 91 ? 4.1 : 4.5);
    }
  });
});

describe('validasi dan angka batas', () => {
  it('angka batas isian dan frekuensi', () => {
    expect(BATAS.namaTampilan).toEqual({ min: 2, maks: 50 });
    expect(BATAS.kataSandiUser).toEqual({ min: 8, maks: 72 });
    expect(BATAS.kataSandiAdmin).toEqual({ min: 10, maks: 72 });
    expect(BATAS.halBalasan).toEqual({ min: 3, maks: 80 });
    expect(BATAS_BIAYA_USD).toEqual({ min: 0.5, maks: 20 });
    expect(BATAS_FOTO.jumlahPerUlasan).toBe(5);
    expect(BATAS_FREKUENSI).toEqual({
      ulasanBaru: 10,
      laporanUlasan: 20,
      laporanTempat: 10,
      laporanSaran: 5,
    });
  });

  it('panjang teks: dirapikan, emoji dihitung satu karakter', () => {
    expect(periksaTeks('  a ', BATAS.namaTampilan)).toBe('Minimal 2 karakter.');
    expect(periksaTeks('', BATAS.namaTampilan)).toBe('Wajib diisi.');
    expect(periksaTeks('', BATAS.isiLaporanTempat)).toBeNull();
    expect(periksaTeks('😀😀', { min: 2, maks: 2 })).toBeNull();
    expect(periksaTeks('a'.repeat(51), BATAS.namaTampilan)).toBe('Maksimal 50 karakter.');
  });

  it('email, kata sandi, ulangi kata sandi, rating', () => {
    expect(periksaEmail('budi@example.com')).toBeNull();
    expect(periksaEmail('budi@example')).toBe('Format email belum benar.');
    expect(periksaEmail('')).toBe('Wajib diisi.');
    expect(periksaKataSandi(' 123456 ')).toBeNull();
    expect(periksaKataSandi('123456789', 'admin')).toBe('Minimal 10 karakter.');
    expect(periksaUlangiKataSandi('abc', 'abd')).toBe('Kata sandi tidak sama.');
    expect(periksaRating(5)).toBeNull();
    expect(periksaRating(0)).toBe('Pilih bintang 1 sampai 5.');
  });

  it('batas biaya Perbarui Data 0,50–20,00 USD, koma atau titik desimal', () => {
    expect(bacaAngka('1,50')).toBe(1.5);
    expect(bacaAngka('1.5')).toBe(1.5);
    expect(bacaAngka('1,5,0')).toBeNull();
    expect(periksaBiayaUsd('0,50')).toBeNull();
    expect(periksaBiayaUsd('20')).toBeNull();
    expect(periksaBiayaUsd('0,49')).toBe('Isi angka antara 0,50 dan 20,00.');
    expect(periksaBiayaUsd('abc')).toBe('Isi angka antara 0,50 dan 20,00.');
  });

  it('foto: jumlah, jenis, ukuran berkas asli', () => {
    const foto = (size, type = 'image/jpeg') => ({ size, type });
    expect(periksaFoto([foto(1000)], 4)).toBeNull();
    expect(periksaFoto([foto(1000), foto(1000)], 4)).toBe('Maksimal 5 foto.');
    expect(periksaFoto([foto(1000, 'application/pdf')])).toBe('Berkas harus berupa gambar.');
    expect(periksaFoto([foto(11 * 1024 * 1024)])).toBe('Ukuran foto maksimal 10 MB.');
  });

  it('periksa satu form sekaligus dan membaca galat isian dari server', () => {
    const hasil = periksaIsian(
      { email: 'x', kata_sandi: '12345678', ulangi: '1234567' },
      {
        email: periksaEmail,
        kata_sandi: (v) => periksaKataSandi(v),
        ulangi: (v, semua) => periksaUlangiKataSandi(v, semua.kata_sandi),
      },
    );
    expect(hasil).toEqual({
      sah: false,
      galat: { email: 'Format email belum benar.', ulangi: 'Kata sandi tidak sama.' },
    });
    expect(
      galatIsianServer({ rincian: { isian: [{ nama: 'pesan', pesan: 'Minimal 10 karakter' }] } }),
    ).toEqual({ pesan: 'Minimal 10 karakter' });
    expect(galatIsianServer(null)).toEqual({});
  });
});

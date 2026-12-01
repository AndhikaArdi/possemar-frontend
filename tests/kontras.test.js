import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { describe, expect, it } from 'vitest';

import { lulusKontras, rasioKontras, teksTerbaik } from '@helpers/kontras';

// Satu sumber warna: token --color-* di src/styles/index.css
const css = readFileSync(resolve(process.cwd(), 'src/styles/index.css'), 'utf8');
const TOKEN = Object.fromEntries(
  [...css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6})\b/gi)].map(([, nama, hex]) => [
    nama,
    hex,
  ]),
);
const warna = (nama) => {
  if (!TOKEN[nama]) throw new Error(`Token --color-${nama} tidak ada di index.css`);
  return TOKEN[nama];
};

describe('helpers/kontras', () => {
  it('hitam di atas putih = 21:1, warna yang sama = 1:1', () => {
    expect(rasioKontras('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(rasioKontras('#7a3e12', '#7a3e12')).toBeCloseTo(1, 5);
  });

  it('urutan warna tidak memengaruhi hasil', () => {
    expect(rasioKontras('#1f1a15', '#f7f4ee')).toBeCloseTo(rasioKontras('#f7f4ee', '#1f1a15'), 10);
  });

  it('menolak warna yang bukan #RRGGBB', () => {
    expect(() => rasioKontras('merah', '#ffffff')).toThrow('#RRGGBB');
    expect(() => rasioKontras('#fff', '#ffffff')).toThrow('#RRGGBB');
  });

  it('lulusKontras memakai batas teks 4,5 dan teks besar/grafis 3', () => {
    expect(lulusKontras('#ffffff', '#c2571a')).toBe(false);
    expect(lulusKontras('#ffffff', '#c2571a', 'besar')).toBe(true);
  });

  it('teksTerbaik memilih warna teks yang lebih kontras (PA-05)', () => {
    expect(teksTerbaik('#2b1a10', ['#1f1a15', '#ffffff'])).toBe('#ffffff');
    expect(teksTerbaik('#f3ede3', ['#1f1a15', '#ffffff'])).toBe('#1f1a15');
  });

  it('token warna terbaca dari index.css', () => {
    expect(Object.keys(TOKEN).length).toBeGreaterThan(50);
    expect(warna('sogan')).toMatch(/^#7a3e12$/i);
  });
});

// [warna teks, warna latar, dipakai untuk] — teks biasa: minimal 4,5:1
const PASANGAN_TEKS = [
  ['teks', 'krem', 'teks utama di latar'],
  ['teks', 'putih', 'teks utama di kartu'],
  ['teks-2', 'krem', 'teks sekunder di latar'],
  ['teks-2', 'putih', 'teks sekunder di kartu'],
  ['teks-2', 'gading', 'teks sekunder di panel gading'],
  ['teks-isi', 'putih', 'isi paragraf'],
  ['sogan', 'krem', 'tautan di latar'],
  ['sogan', 'putih', 'tautan di kartu'],
  ['putih', 'sogan', 'tombol utama'],
  ['putih', 'sogan-tua', 'tombol utama saat hover'],
  ['putih', 'gelap', 'tab/segmen aktif, nomor urut, chip aktif admin'],
  ['teks-terang', 'gelap', 'teks footer dan sidebar'],
  ['teks-terang-2', 'gelap', 'teks redup footer dan sidebar'],
  ['label-terang', 'gelap', 'label kelompok sidebar'],
  ['teks-terang', 'gelap-2', 'menu sidebar aktif'],
  ['kuning-teks', 'kuning', 'lencana kuning admin'],
  ['bahaya', 'putih', 'teks bahaya'],
  ['peringatan-teks', 'peringatan', 'kotak peringatan dan galat'],
  ['peringatan-teks-2', 'peringatan', 'lencana oranye'],
  ['info-teks', 'info', 'kotak info'],
  ['info-teks-2', 'info', 'lencana biru'],
  ['buka', 'putih', 'status buka'],
  ['skor-teks', 'skor', 'lencana skor'],
  ['teks-isi', 'garis-pemisah', 'lencana "Data kurang" dan lencana abu'],
  ['sogan-tua', 'chip-aktif', 'chip aktif sisi user'],
  ['teks-2', 'garis-pemisah', 'tab segmen yang tidak aktif'],
  ['teks', 'terpilih', 'baris terpilih'],
  ['teks', 'belum-dibaca', 'notifikasi belum dibaca'],
  ['data-positif', 'putih', 'teks perubahan membaik'],
  ['peringatan-teks-2', 'putih', 'teks perubahan memburuk'],
  ['putih', 'oker', 'angka di titik tahap yang sedang berjalan'],
  ['putih', 'data-positif', 'teks putih di sel biru tua'],
  ['teks', 'data-netral', 'teks gelap di netral'],
  ['teks', 'data-tengah', 'teks gelap di titik tengah skala'],
  ['emas', 'gelap', 'aksara Jawa di footer (16 px)'],
  ['emas-muda', 'gelap', 'lencana "Admin" di sidebar (11 px)'],
  ['putih', 'gelap-2', 'menu sidebar admin aktif'],
];

// Teks besar (>= 24 px, atau >= 18,66 px tebal): minimal 3:1
const PASANGAN_BESAR = [
  ['oker', 'krem', '"Semar" di logo'],
  ['emas', 'gelap', 'logo di atas latar gelap'],
];

// Unsur grafis yang membawa arti (ikon, batang, cincin fokus): minimal 3:1
const PASANGAN_GRAFIS = [
  ['skor-tinggi', 'putih', 'batang skor >= 70'],
  ['skor-sedang', 'putih', 'batang skor 50-69'],
  ['skor-rendah', 'putih', 'batang skor < 50'],
  ['bintang', 'putih', 'ikon bintang rating'],
  ['sogan', 'krem', 'cincin fokus keyboard di latar'],
  ['sogan', 'putih', 'cincin fokus keyboard di kartu'],
  ['sogan', 'chip-aktif', 'ikon notifikasi balasan laporan'],
];

const PASANGAN_DITERIMA = [
  ['putih', 'badge', 'badge jumlah 11-12 px tebal (4,49:1)'],
  ['oker', 'krem', 'teks kecil oker 13-14 px tebal (4,26:1)'],
];

describe('kontras pasangan warna token', () => {
  it.each(PASANGAN_TEKS)('teks %s di atas %s >= 4,5:1 (%s)', (depan, latar) => {
    expect(rasioKontras(warna(depan), warna(latar))).toBeGreaterThanOrEqual(4.5);
  });

  it.each(PASANGAN_BESAR)('teks besar %s di atas %s >= 3:1 (%s)', (depan, latar) => {
    expect(rasioKontras(warna(depan), warna(latar))).toBeGreaterThanOrEqual(3);
  });

  it.each(PASANGAN_DITERIMA)('diterima: %s di atas %s >= 3:1 (%s)', (depan, latar) => {
    expect(rasioKontras(warna(depan), warna(latar))).toBeGreaterThanOrEqual(3);
  });

  it.each(PASANGAN_GRAFIS)('grafis %s di atas %s >= 3:1 (%s)', (depan, latar) => {
    expect(rasioKontras(warna(depan), warna(latar))).toBeGreaterThanOrEqual(3);
  });
});

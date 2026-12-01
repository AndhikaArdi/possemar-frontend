import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { KECAMATAN } from '../src/data/kecamatan.js';

const [, , sumber, tujuan = 'public/data/kecamatan-semarang.geojson'] = process.argv;

if (!sumber) {
  console.error('Pakai: node scripts/siapkan-geojson.mjs <path ke kecamatan-semarang.geojson>');
  process.exit(1);
}

const asal = JSON.parse(readFileSync(sumber, 'utf8'));
const perNama = new Map(KECAMATAN.map((k) => [k.nama, k]));

const fitur = asal.features
  .map((f) => {
    const k = perNama.get(f.properties?.nama);
    if (!k) throw new Error(`Nama kecamatan tidak dikenal: ${f.properties?.nama}`);
    return { type: 'Feature', properties: { kode: k.kode, nama: k.nama }, geometry: f.geometry };
  })
  .sort((a, b) => a.properties.kode.localeCompare(b.properties.kode));

const kodeUnik = new Set(fitur.map((f) => f.properties.kode));
if (fitur.length !== KECAMATAN.length || kodeUnik.size !== KECAMATAN.length) {
  throw new Error(`Harus ${KECAMATAN.length} kecamatan unik, ditemukan ${kodeUnik.size}`);
}

mkdirSync(dirname(tujuan), { recursive: true });
writeFileSync(tujuan, `${JSON.stringify({ type: 'FeatureCollection', features: fitur })}\n`);
console.log(`Selesai: ${fitur.length} kecamatan dengan kode -> ${tujuan}`);

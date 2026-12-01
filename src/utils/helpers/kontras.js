// Rasio kontras WCAG 2.x (https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio).
// Dipakai tes pasangan warna (tests/kontras.test.js) dan pemilihan warna angka di sel

export const BATAS_KONTRAS = Object.freeze({ teks: 4.5, besar: 3, grafis: 3 });

const keLinear = (kanal) => {
  const c = kanal / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

export const luminansi = (hex) => {
  const h = String(hex).trim().replace(/^#/, '');
  if (!/^[0-9a-f]{6}$/i.test(h)) {
    throw new Error(`Warna harus berbentuk #RRGGBB: ${hex}`);
  }
  const [r, g, b] = [0, 2, 4].map((i) => keLinear(parseInt(h.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const rasioKontras = (warnaA, warnaB) => {
  const [terang, gelap] = [luminansi(warnaA), luminansi(warnaB)].sort((x, y) => y - x);
  return (terang + 0.05) / (gelap + 0.05);
};

// jenis: 'teks' (< 18,66 px tebal / < 24 px), 'besar' (teks besar), 'grafis' (ikon, batang)
export const lulusKontras = (depan, latar, jenis = 'teks') =>
  rasioKontras(depan, latar) >= BATAS_KONTRAS[jenis];

// Warna teks dengan kontras tertinggi di atas latar (PA-05)
export const teksTerbaik = (latar, pilihan) =>
  pilihan.reduce((terbaik, warna) =>
    rasioKontras(warna, latar) > rasioKontras(terbaik, latar) ? warna : terbaik,
  );

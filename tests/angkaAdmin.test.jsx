import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GrafikTren from '@admin/components/GrafikTren';
import Heatmap from '@admin/components/Heatmap';
import KartuKpi from '@admin/components/KartuKpi';
import {
  nilaiTren,
  persenSentimen,
  segmenGaris,
  teksPerubahan,
  urutkanDenganKurang,
} from '@helpers/angkaAdmin';
import { TEKS_DATA, teksDiAtas, warnaSkorData } from '@helpers/warnaData';

// Langkah 6.2: hanya kriteria "selesai bila" + logika angka. Tampilan dicek lewat tangkapan layar.

const rgb = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
};

const HEATMAP = [
  {
    id: 1,
    nama: 'Tugu',
    aspek: [
      { aspek: 'pelayanan_petugas_staf', skor: 95, n: 40 },
      { aspek: 'waktu_tunggu_antrean', skor: 50, n: 12 },
      { aspek: 'pengiriman_kurir', skor: 10, n: 9 },
      { aspek: 'lokasi_aksesibilitas', skor: 77, n: 4 },
    ],
  },
];

describe('Data kurang di bawah 5', () => {
  it('KartuKpi: n 4 → "Data kurang" tanpa angka dan tanpa perubahan; n 5 → angka', () => {
    const { rerender } = render(
      <KartuKpi label="Skor kota" angka={{ nilai: 47, n: 4, perubahan: -6 }} jenis="skor" />,
    );
    expect(screen.getByText('Data kurang')).toBeInTheDocument();
    expect(screen.queryByText('47')).not.toBeInTheDocument();
    expect(screen.queryByText(/turun 6 poin/)).not.toBeInTheDocument();

    rerender(
      <KartuKpi label="Skor kota" angka={{ nilai: 47, n: 5, perubahan: -6 }} jenis="skor" />,
    );
    expect(screen.getByText('47')).toBeInTheDocument();
    expect(screen.getByText(/turun 6 poin, memburuk/)).toBeInTheDocument();
  });

  it('Heatmap: sel dengan n < 5 bergaris tanpa angka, dibaca "Data kurang"', () => {
    render(<Heatmap judul="Heatmap uji" baris={HEATMAP} legenda={false} />);
    const sel = screen.getByTitle('Tugu, Lokasi & akses: Data kurang');
    expect(sel).toHaveClass('latar-data-kurang');
    expect(sel).toHaveTextContent('Data kurang');
    expect(sel).not.toHaveTextContent('77');
  });
});

describe('Tren terputus', () => {
  it('bulan dengan n < 5 tidak punya titik: garis dipotong, bukan turun ke nol', () => {
    expect(nilaiTren({ persen_negatif: 30, n: 4 }, 'persen_negatif')).toBeNull();
    expect(nilaiTren({ persen_negatif: 30, n: 5 }, 'persen_negatif')).toBe(30);
    expect(segmenGaris([12, null, 15, 16])).toEqual([[0], [2, 3]]);

    const titik = [
      { bulan: '2026-01', sebagian: false, persen_negatif: 20, n: 30 },
      { bulan: '2026-02', sebagian: false, persen_negatif: 25, n: 4 },
      { bulan: '2026-03', sebagian: false, persen_negatif: 30, n: 30 },
      { bulan: '2026-04', sebagian: false, persen_negatif: 35, n: 30 },
    ];
    const { container } = render(
      <GrafikTren
        judul="Tren uji"
        titik={titik}
        garis={{ kunci: 'persen_negatif', label: '% negatif' }}
      />,
    );
    expect(container.querySelectorAll('[data-segmen="titik"]')).toHaveLength(1);
    expect(container.querySelectorAll('[data-segmen="garis"]')).toHaveLength(1);
    const tabel = screen.getByRole('table', { name: 'Tren uji' });
    expect(within(tabel).getByRole('row', { name: /Februari 2026/ })).toHaveTextContent(
      'Data kurang',
    );
  });
});

describe('Warna teks sel (PA-05)', () => {
  it('angka di sel memakai gelap atau putih, mana yang kontrasnya lebih tinggi', () => {
    render(<Heatmap judul="Heatmap uji" baris={HEATMAP} legenda={false} />);
    const tinggi = screen.getByTitle(/Tugu, Pelayanan petugas: 95/);
    const tengah = screen.getByTitle(/Tugu, Waktu tunggu: 50/);
    const rendah = screen.getByTitle(/Tugu, Pengiriman: 10/);
    expect(tinggi.style.color).toBe(rgb(TEKS_DATA.terang));
    expect(tengah.style.color).toBe(rgb(TEKS_DATA.gelap));
    [
      [tinggi, 95],
      [tengah, 50],
      [rendah, 10],
    ].forEach(([sel, skor]) => {
      const latar = warnaSkorData(skor);
      expect(sel.style.backgroundColor).toBe(rgb(latar));
      expect(sel.style.color).toBe(rgb(teksDiAtas(latar)));
    });
  });
});

describe('Logika angka admin', () => {
  it('arah perubahan: skor/rating naik membaik, % negatif naik memburuk, 0 tetap', () => {
    expect(teksPerubahan(3, 'skor')).toMatchObject({ simbol: '▲', teks: '3 poin', arah: 'baik' });
    expect(teksPerubahan(3, 'persen')).toMatchObject({ arah: 'buruk' });
    expect(teksPerubahan(-0.12, 'rating')).toMatchObject({
      simbol: '▼',
      teks: '0,1',
      arah: 'buruk',
    });
    expect(teksPerubahan(0.2, 'skor')).toMatchObject({ arah: 'tetap' });
    expect(teksPerubahan(null, 'skor')).toBeNull();
  });

  it('urutan: "Data kurang" selalu di bawah, naik maupun turun', () => {
    const daftar = [{ s: 40 }, { s: null }, { s: 80 }, { s: 60 }];
    expect(urutkanDenganKurang(daftar, (b) => b.s, 'turun').map((b) => b.s)).toEqual([
      80,
      60,
      40,
      null,
    ]);
    expect(urutkanDenganKurang(daftar, (b) => b.s, 'naik').map((b) => b.s)).toEqual([
      40,
      60,
      80,
      null,
    ]);
  });

  it('persen sebaran sentimen berjumlah tepat 100', () => {
    const p = persenSentimen({ positif: 1, netral: 1, negatif: 1 });
    expect(p.positif + p.netral + p.negatif).toBe(100);
    expect(persenSentimen({ positif: 0, netral: 0, negatif: 0 })).toEqual({
      positif: 0,
      netral: 0,
      negatif: 0,
    });
  });
});

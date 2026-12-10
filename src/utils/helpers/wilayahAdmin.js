import { ASPEK, labelPendekAspek } from '@data/aspek';
import { KECAMATAN } from '@data/kecamatan';
import { adaData, urutkanDenganKurang } from './angkaAdmin';
import { angka, desimal, persen } from './format';
import { warnaJumlah, warnaPersenNegatif, warnaSkorData } from './warnaData';

// Aturan Peta Wilayah admin (fitur_admin_peta_wilayah.md 2; PA-04 ukuran pewarnaan)

export const ASPEK_BAWAAN = 'pelayanan_petugas_staf';
export const MAKS_BANDING = 3;

export const UKURAN = Object.freeze([
  { nilai: 'rating', label: 'Rating umum' },
  { nilai: 'aspek', label: 'Skor aspek' },
  { nilai: 'negatif', label: '% sebutan negatif' },
  { nilai: 'jumlah', label: 'Jumlah ulasan' },
]);

const KODE_ASPEK = new Set(ASPEK.map((a) => a.kode));
const ID_KECAMATAN = new Set(KECAMATAN.map((k) => k.id));

// Keadaan halaman dari URL; nilai tak dikenal = bawaan
export const bacaParamWilayah = (cari) => {
  const ukuran = UKURAN.some((u) => u.nilai === cari.get('ukuran')) ? cari.get('ukuran') : 'aspek';
  const aspek = KODE_ASPEK.has(cari.get('aspek')) ? cari.get('aspek') : ASPEK_BAWAAN;
  const kec = Number(cari.get('kecamatan'));
  const urut =
    cari.get('urut') === 'nama' || KODE_ASPEK.has(cari.get('urut')) ? cari.get('urut') : null;
  const banding = [
    ...new Set(
      (cari.get('banding') ?? '')
        .split(',')
        .map(Number)
        .filter((id) => ID_KECAMATAN.has(id)),
    ),
  ].slice(0, MAKS_BANDING);
  return {
    ukuran,
    aspek,
    kecamatan: ID_KECAMATAN.has(kec) ? kec : null,
    isi: cari.get('isi') === 'negatif' ? 'negatif' : 'skor',
    urut,
    arah: cari.get('arah') === 'turun' ? 'turun' : 'naik',
    banding,
    pin: cari.get('pin') === '1',
  };
};

const sebutan = (kec, aspek) => kec.aspek.find((a) => a.aspek === aspek) ?? null;

// Rating 1–5 diubah ke 0–100 lalu memakai skala skor (PA-04)
export const ratingKeSkor = (r) => (r === null || r === undefined ? null : ((r - 1) / 4) * 100);

// Nilai satu kecamatan untuk ukuran terpilih; null = Data kurang
export const nilaiUkuran = (kec, ukuran, aspek) => {
  if (ukuran === 'rating')
    return adaData(kec.rating_rata.nilai, kec.rating_rata.n) ? kec.rating_rata.nilai : null;
  if (ukuran === 'negatif') {
    return adaData(kec.persen_negatif.nilai, kec.persen_negatif.n)
      ? kec.persen_negatif.nilai
      : null;
  }
  if (ukuran === 'jumlah') return kec.jumlah_ulasan;
  const s = sebutan(kec, aspek);
  return s && adaData(s.skor, s.n) ? s.skor : null;
};

export const warnaUkuran = (nilai, ukuran, maksJumlah) => {
  if (nilai === null) return null;
  if (ukuran === 'rating') return warnaSkorData(ratingKeSkor(nilai));
  if (ukuran === 'negatif') return warnaPersenNegatif(nilai);
  if (ukuran === 'jumlah') return warnaJumlah(nilai, maksJumlah);
  return warnaSkorData(nilai);
};

export const teksUkuran = (nilai, ukuran) => {
  if (nilai === null) return null;
  if (ukuran === 'rating') return desimal(nilai, 1);
  if (ukuran === 'negatif') return persen(nilai);
  return angka(nilai);
};

export const namaUkuran = (ukuran, aspek) =>
  ukuran === 'aspek'
    ? `skor ${labelPendekAspek(aspek).toLowerCase()}`
    : (UKURAN.find((u) => u.nilai === ukuran)?.label.toLowerCase() ?? '');

// Baris heatmap diurutkan menurut nama atau satu kolom; sel data kurang selalu di bawah
export const urutkanBarisHeatmap = (baris, { urut, arah, isi }) => {
  if (!urut || urut === 'nama') {
    const hasil = [...baris].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
    return arah === 'turun' ? hasil.reverse() : hasil;
  }
  return urutkanDenganKurang(
    baris,
    (b) => {
      const s = b.aspek.find((a) => a.aspek === urut);
      if (!s || !adaData(isi === 'negatif' ? s.persen_negatif : s.skor, s.n)) return null;
      return isi === 'negatif' ? s.persen_negatif : s.skor;
    },
    arah,
  );
};

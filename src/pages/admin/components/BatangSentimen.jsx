import { angka } from '@helpers/format';
import { persenSentimen } from '@helpers/angkaAdmin';

const BAGIAN = [
  { kunci: 'positif', label: 'positif', warna: 'bg-data-positif' },
  { kunci: 'netral', label: 'netral', warna: 'bg-data-netral' },
  { kunci: 'negatif', label: 'negatif', warna: 'bg-data-negatif' },
];

// Batang bertumpuk positif · netral · negatif (hitungan mentah SebutanAspek).
// Satu gambar untuk pembaca layar: "Pelayanan petugas: positif 30%, … dari 1.420 sebutan".
const BatangSentimen = ({ positif = 0, netral = 0, negatif = 0, label, className = '' }) => {
  const nilai = { positif, netral, negatif };
  const total = positif + netral + negatif;
  const persen = persenSentimen(nilai);
  const uraian =
    total > 0
      ? `${BAGIAN.map((b) => `${b.label} ${persen[b.kunci]}%`).join(', ')} dari ${angka(total)} sebutan`
      : 'belum ada sebutan';
  return (
    <div
      role="img"
      aria-label={label ? `${label}: ${uraian}` : uraian}
      className={`flex h-3.5 w-full overflow-hidden rounded-full bg-garis-pemisah ${className}`}
    >
      {total > 0 &&
        BAGIAN.map((b) => (
          <span
            key={b.kunci}
            className={b.warna}
            style={{ width: `${(nilai[b.kunci] / total) * 100}%` }}
          />
        ))}
    </div>
  );
};

export default BatangSentimen;

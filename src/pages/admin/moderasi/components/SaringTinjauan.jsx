import ChipPilihan from '@components/ChipPilihan';
import { angka } from '@helpers/format';
import { SARING_TINJAUAN } from '@helpers/moderasi';

// Chip Belum ditinjau (bawaan) / Sudah ditinjau / Semua (2.1, 2.2). jumlahBelum dari A-21
// `antrean` (null bila belum dimuat): jumlah laporan, hanya di chip "Belum ditinjau" (kanvas).
const SaringTinjauan = ({ nilai, jumlahBelum, onGanti }) => (
  <div role="group" aria-label="Saring status tinjauan" className="flex flex-wrap gap-1.5">
    {SARING_TINJAUAN.map((s) => (
      <ChipPilihan key={s.nilai} terpilih={nilai === s.nilai} onClick={() => onGanti(s.nilai)}>
        {s.nilai === 'belum' && jumlahBelum !== null
          ? `${s.label} · ${angka(jumlahBelum)} laporan`
          : s.label}
      </ChipPilihan>
    ))}
  </div>
);

export default SaringTinjauan;

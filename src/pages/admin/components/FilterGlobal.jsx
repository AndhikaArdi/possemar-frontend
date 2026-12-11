import KolomPilihan from '@components/KolomPilihan';
import { FILTER_BAWAAN, PERIODE, SUMBER } from '@data/periode';
import { useFilterUrl } from '@hooks/useFilterUrl';
import FilterLipat from './FilterLipat';

// Filter global Periode + Sumber di bilah atas. Di layar sempit dilipat jadi tombol
// "Periode & sumber (n)" (n = yang tidak bawaan), agar tidak tertukar dengan tombol "Filter"
// halaman (Q1 6.13.1).
const FilterGlobal = () => {
  const { periode, sumber, atur } = useFilterUrl();
  const jumlahAktif =
    Number(periode !== FILTER_BAWAAN.periode) + Number(sumber !== FILTER_BAWAAN.sumber);
  return (
    <FilterLipat
      label="Periode & sumber"
      judul="Periode dan sumber"
      jumlahAktif={jumlahAktif}
      onHapusSemua={() => atur(FILTER_BAWAAN)}
    >
      <KolomPilihan
        label="Periode"
        gayaLabel="samping"
        pilihan={PERIODE}
        value={periode}
        onChange={(e) => atur({ periode: e.target.value })}
      />
      <div
        role="group"
        aria-label="Sumber ulasan"
        className="flex overflow-hidden rounded-tombol border border-garis-isian"
      >
        {SUMBER.map((s, i) => (
          <button
            key={s.nilai}
            type="button"
            aria-pressed={sumber === s.nilai}
            onClick={() => atur({ sumber: s.nilai })}
            className={`min-h-10 px-3.5 text-14 font-semibold ${i > 0 ? 'border-l border-garis-isian' : ''} ${sumber === s.nilai ? 'bg-gelap text-putih' : 'bg-putih text-teks hover:bg-gading'}`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </FilterLipat>
  );
};

export default FilterGlobal;

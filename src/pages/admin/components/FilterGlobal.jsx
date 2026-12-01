import KolomPilihan from '@components/KolomPilihan';
import { PERIODE, SUMBER } from '@data/periode';
import { useFilterUrl } from '@hooks/useFilterUrl';

const FilterGlobal = () => {
  const { periode, sumber, atur } = useFilterUrl();
  return (
    <>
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
    </>
  );
};

export default FilterGlobal;

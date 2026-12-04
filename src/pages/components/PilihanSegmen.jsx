import { useRef } from 'react';

const ARAH = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

// Radiogroup bersegmen (Terbaik/Terburuk). Panah kiri/kanan memindah pilihan
const PilihanSegmen = ({ label, pilihan, nilai, onPilih, className = '' }) => {
  const tombol = useRef([]);

  const geser = (e, i) => {
    const arah = ARAH[e.key];
    if (!arah) return;
    e.preventDefault();
    const j = (i + arah + pilihan.length) % pilihan.length;
    onPilih(pilihan[j].nilai);
    tombol.current[j]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex h-11 overflow-hidden rounded-isian border border-garis-isian ${className}`}
    >
      {pilihan.map((p, i) => {
        const aktif = p.nilai === nilai;
        return (
          <button
            key={p.nilai}
            ref={(el) => {
              tombol.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={aktif}
            tabIndex={aktif ? 0 : -1}
            onClick={() => onPilih(p.nilai)}
            onKeyDown={(e) => geser(e, i)}
            className={`px-4 text-14 font-bold ${aktif ? 'bg-gelap text-putih' : 'bg-putih text-teks hover:bg-gading'}`}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
};

export default PilihanSegmen;

import { useRef } from 'react';

const ARAH = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

// Radiogroup bersegmen (Terbaik/Terburuk). Panah kiri/kanan memindah pilihan.
// ringkas: bentuk pil 36 px (baris filter Hasil Pencarian)
const PilihanSegmen = ({ label, pilihan, nilai, onPilih, ringkas = false, className = '' }) => {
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
      className={`inline-flex overflow-hidden border border-garis-isian ${ringkas ? 'h-9 rounded-full' : 'h-11 rounded-isian'} ${className}`}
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
            className={`text-14 ${ringkas ? 'px-3.5 font-semibold' : 'px-4 font-bold'} ${aktif ? (ringkas ? 'bg-sogan text-putih' : 'bg-gelap text-putih') : 'bg-putih text-teks hover:bg-gading'}`}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
};

export default PilihanSegmen;

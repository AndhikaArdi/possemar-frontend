const PANAH = (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    className="pointer-events-none size-4 shrink-0 fill-none stroke-current"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 8l5 5 5-5" />
  </svg>
);

// Kelas bersama pil (juga dipakai pil kotak centang "Cukup data")
export const GAYA_PIL =
  'relative inline-flex items-center gap-1.5 rounded-full border text-14 font-semibold';
export const PIL_KOSONG = 'border-garis-isian bg-putih text-teks';
export const PIL_TERISI = 'border-sogan bg-chip-aktif text-sogan-tua';

// Tombol pil: teks = nama filter (kosong) atau pilihan yang aktif (diawali `awalan`); <select>
// transparan di atasnya tetap menangani klik, keyboard, dan pembaca layar.
// besar: 40 px (saringan ulasan); bawaan 36 px (baris filter Hasil Pencarian)
const PilPilihan = ({
  label,
  labelAksesibel = label,
  pilihan,
  nilai,
  bawaan = '',
  awalan = '',
  besar = false,
  onUbah,
}) => {
  const terisi = nilai !== bawaan;
  const teks = terisi ? `${awalan}${pilihan.find((p) => p.nilai === nilai)?.label ?? ''}` : label;
  return (
    <div
      className={`${GAYA_PIL} ${besar ? 'h-10' : 'h-9'} px-3.5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-sogan ${terisi ? PIL_TERISI : PIL_KOSONG}`}
    >
      <span aria-hidden="true">{teks}</span>
      {PANAH}
      <select
        aria-label={labelAksesibel}
        value={nilai}
        onChange={(e) => onUbah(e.target.value)}
        className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
      >
        {pilihan.map((p) => (
          <option key={p.nilai} value={p.nilai} disabled={p.nonaktif}>
            {p.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default PilPilihan;

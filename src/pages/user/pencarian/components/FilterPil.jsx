import { useId } from 'react';
import PilihanSegmen from '@components/PilihanSegmen';
import { BATAS_MINIMAL_ULASAN } from '@data/batas';
import {
  PILIHAN_ASPEK_SEMUA,
  PILIHAN_BUKA,
  PILIHAN_RATING,
  PILIHAN_URUT_ASPEK,
  PILIHAN_WILAYAH,
  alasanTerdekat,
  labelUrutan,
  rapikanFilter,
} from '@helpers/filterPencarian';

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

const GAYA_PIL =
  'relative inline-flex h-9 items-center gap-1.5 rounded-full border text-14 font-semibold';
const PIL_KOSONG = 'border-garis-isian bg-putih text-teks';
const PIL_TERISI = 'border-sogan bg-chip-aktif text-sogan-tua';

// Tombol pil: teks = nama filter (kosong) atau pilihan yang aktif; <select> transparen di atasnya
// tetap menangani klik, keyboard, dan pembaca layar
const Pil = ({ label, labelAksesibel = label, pilihan, nilai, bawaan = '', onUbah }) => {
  const terisi = nilai !== bawaan;
  const teks = terisi ? pilihan.find((p) => p.nilai === nilai)?.label : label;
  return (
    <div
      className={`${GAYA_PIL} px-3.5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-sogan ${terisi ? PIL_TERISI : PIL_KOSONG}`}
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

// Baris filter desktop Hasil Pencarian dalam bentuk pil (36 px)
const FilterPil = ({ nilai, onUbah, login = false, adaLokasi = false }) => {
  const idCukup = useId();
  const ubah = (bagian) => onUbah(rapikanFilter({ ...nilai, ...bagian }));
  const alasan = alasanTerdekat(login, adaLokasi);
  const pilihanUrut = [
    { nilai: 'rating', label: labelUrutan('rating') },
    { nilai: 'ulasan', label: labelUrutan('ulasan') },
    {
      nilai: 'terdekat',
      label: alasan ? `Terdekat (${alasan})` : labelUrutan('terdekat'),
      nonaktif: Boolean(alasan),
    },
  ];

  return (
    <div role="group" aria-label="Filter" className="flex flex-wrap items-center gap-2">
      <Pil
        label="Wilayah"
        pilihan={PILIHAN_WILAYAH}
        nilai={nilai.kecamatan ? String(nilai.kecamatan) : ''}
        onUbah={(v) => ubah({ kecamatan: v || null })}
      />
      <Pil
        label="Aspek"
        pilihan={PILIHAN_ASPEK_SEMUA}
        nilai={nilai.aspek ?? ''}
        onUbah={(v) => ubah({ aspek: v || null, urutan: null })}
      />
      {nilai.aspek ? (
        <PilihanSegmen
          label="Urutan aspek"
          pilihan={PILIHAN_URUT_ASPEK}
          nilai={nilai.urutan}
          onPilih={(urutan) => ubah({ urutan })}
          ringkas
        />
      ) : (
        <Pil
          label="Urutkan"
          labelAksesibel="Urutkan (tanpa aspek)"
          pilihan={pilihanUrut}
          nilai={nilai.urutan}
          bawaan="rating"
          onUbah={(v) => ubah({ urutan: v })}
        />
      )}
      <Pil
        label="Rating minimal"
        pilihan={PILIHAN_RATING}
        nilai={nilai.rating ? String(nilai.rating) : ''}
        onUbah={(v) => ubah({ rating: v || null })}
      />
      <Pil
        label="Jam buka"
        pilihan={PILIHAN_BUKA}
        nilai={nilai.buka ?? ''}
        onUbah={(v) => ubah({ buka: v || null })}
      />
      <label
        htmlFor={idCukup}
        title={nilai.aspek ? undefined : 'Pilih aspek dulu'}
        className={`${GAYA_PIL} px-3 ${!nilai.aspek ? 'cursor-not-allowed border-garis-isian bg-krem text-teks-2' : `cursor-pointer ${nilai.cukup ? PIL_TERISI : PIL_KOSONG}`}`}
      >
        <input
          id={idCukup}
          type="checkbox"
          checked={nilai.cukup}
          disabled={!nilai.aspek}
          onChange={(e) => ubah({ cukup: e.target.checked })}
          aria-describedby={nilai.aspek ? undefined : `${idCukup}-ket`}
          className="size-4 accent-sogan"
        />
        Cukup data (min. {BATAS_MINIMAL_ULASAN} ulasan)
        {!nilai.aspek && (
          <span id={`${idCukup}-ket`} className="sr-only">
            Pilih aspek dulu.
          </span>
        )}
      </label>
    </div>
  );
};

export default FilterPil;

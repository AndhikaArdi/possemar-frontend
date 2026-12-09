import { useId } from 'react';

const ARTI = ['', 'Sangat buruk', 'Buruk', 'Biasa', 'Bagus', 'Sangat bagus'];

// Pilihan bintang 1–5 dari radio asli (panah kiri/kanan memindah pilihan)
const PilihBintang = ({ nilai, onUbah, galat }) => {
  const nama = useId();
  const idGalat = `${nama}-galat`;
  return (
    <fieldset aria-describedby={galat ? idGalat : undefined} className="flex flex-col gap-1">
      <legend className="mb-1 text-13 font-bold">
        Rating
        <span aria-hidden="true" className="text-bahaya">
          {' '}
          *
        </span>
      </legend>
      <div className="flex items-center gap-2">
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-0.5">
              <input
                type="radio"
                name={nama}
                value={n}
                checked={nilai === n}
                onChange={() => onUbah(n)}
                aria-label={`${n} bintang`}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className={`block rounded-lencana px-0.5 text-28 leading-none peer-focus-visible:outline-3 peer-focus-visible:outline-sogan ${n <= (nilai ?? 0) ? 'text-bintang' : 'text-garis-isian hover:text-bintang/60'}`}
              >
                ★
              </span>
            </label>
          ))}
        </div>
        {nilai && <span className="text-13 text-teks-2">{ARTI[nilai]}</span>}
      </div>
      {galat && (
        <p id={idGalat} className="text-13 font-semibold text-bahaya">
          {galat}
        </p>
      )}
    </fieldset>
  );
};

export default PilihBintang;

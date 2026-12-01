import { useId } from 'react';

const LABEL = {
  form: 'text-13 font-bold',
  filter: 'text-12 font-bold text-teks-2',
  samping: 'text-13 text-teks-2',
};

const KolomPilihan = ({
  label,
  pilihan,
  galat,
  keterangan,
  labelTersembunyi = false,
  gayaLabel = 'form',
  id,
  className = '',
  children,
  ...sisa
}) => {
  const idOtomatis = useId();
  const idKolom = id ?? idOtomatis;
  const idKeterangan = keterangan ? `${idKolom}-ket` : undefined;
  const idGalat = galat ? `${idKolom}-galat` : undefined;
  const dijelaskan = [idKeterangan, idGalat].filter(Boolean).join(' ') || undefined;

  return (
    <div
      className={`${gayaLabel === 'samping' ? 'flex items-center gap-2' : 'flex flex-col gap-1.5'} ${className}`}
    >
      <label htmlFor={idKolom} className={labelTersembunyi ? 'sr-only' : LABEL[gayaLabel]}>
        {label}
      </label>
      <div className="relative">
        <select
          id={idKolom}
          aria-invalid={galat ? true : undefined}
          aria-describedby={dijelaskan}
          className="min-h-11 w-full cursor-pointer appearance-none rounded-isian border border-garis-isian bg-putih pr-10 pl-3 text-15 text-teks focus:border-sogan aria-[invalid=true]:border-bahaya disabled:cursor-not-allowed disabled:bg-krem admin:min-h-[42px] admin:rounded-tombol admin:text-14"
          {...sisa}
        >
          {pilihan
            ? pilihan.map((p) => (
                <option key={p.nilai} value={p.nilai}>
                  {p.label}
                </option>
              ))
            : children}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 fill-none stroke-teks-2"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 8l5 5 5-5" />
        </svg>
      </div>
      {keterangan && (
        <p id={idKeterangan} className="text-12 text-teks-2">
          {keterangan}
        </p>
      )}
      {galat && (
        <p id={idGalat} className="text-13 font-semibold text-bahaya">
          {galat}
        </p>
      )}
    </div>
  );
};

export default KolomPilihan;

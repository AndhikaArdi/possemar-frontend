import { useId } from 'react';

const LABEL = {
  form: 'text-13 font-bold',
  filter: 'text-12 font-bold text-teks-2',
};

const ISIAN =
  'w-full rounded-isian border border-garis-isian bg-putih px-3 text-15 text-teks ' +
  'placeholder:text-teks-2 focus:border-sogan aria-[invalid=true]:border-bahaya ' +
  'disabled:cursor-not-allowed disabled:bg-krem disabled:text-teks-isi ' +
  'read-only:bg-krem read-only:text-teks-isi ' +
  'admin:rounded-tombol admin:text-14';

const IsianTeks = ({
  label,
  galat,
  keterangan,
  multiBaris = false,
  wajib = false,
  labelTersembunyi = false,
  gayaLabel = 'form',
  akhiran = null,
  id,
  className = '',
  ...sisa
}) => {
  const idOtomatis = useId();
  const idIsian = id ?? idOtomatis;
  const idKeterangan = keterangan ? `${idIsian}-ket` : undefined;
  const idGalat = galat ? `${idIsian}-galat` : undefined;
  const dijelaskan = [idKeterangan, idGalat].filter(Boolean).join(' ') || undefined;
  const Elemen = multiBaris ? 'textarea' : 'input';
  const isian = (
    <Elemen
      id={idIsian}
      required={wajib}
      aria-invalid={galat ? true : undefined}
      aria-describedby={dijelaskan}
      className={`${ISIAN} ${multiBaris ? 'min-h-28 resize-y py-2.5' : 'min-h-11 admin:min-h-[42px]'} ${akhiran ? 'pr-12' : ''}`}
      {...sisa}
    />
  );

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={idIsian} className={labelTersembunyi ? 'sr-only' : LABEL[gayaLabel]}>
        {label}
        {wajib && (
          <span aria-hidden="true" className="text-bahaya">
            {' '}
            *
          </span>
        )}
      </label>
      {akhiran ? (
        <div className="relative">
          {isian}
          <div className="absolute top-1 right-1">{akhiran}</div>
        </div>
      ) : (
        isian
      )}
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

export default IsianTeks;

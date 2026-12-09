import { useId } from 'react';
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
import KolomPilihan from './KolomPilihan';
import PilihanSegmen from './PilihanSegmen';

// Semua kontrol filter pencarian (terkendali): nilai = objek filter, onUbah(filterBaru)
const FilterPencarian = ({ nilai, onUbah, login = false, adaLokasi = false, className = '' }) => {
  const idCukup = useId();
  const ubah = (bagian) => onUbah(rapikanFilter({ ...nilai, ...bagian }));
  const alasan = alasanTerdekat(login, adaLokasi);

  return (
    <div
      role="group"
      aria-label="Filter"
      className={`grid gap-3.5 sm:grid-cols-2 sm:items-end ${className}`}
    >
      <KolomPilihan
        label="Wilayah"
        gayaLabel="filter"
        pilihan={PILIHAN_WILAYAH}
        value={nilai.kecamatan ? String(nilai.kecamatan) : ''}
        onChange={(e) => ubah({ kecamatan: e.target.value || null })}
      />
      <KolomPilihan
        label="Aspek"
        gayaLabel="filter"
        pilihan={PILIHAN_ASPEK_SEMUA}
        value={nilai.aspek ?? ''}
        onChange={(e) => ubah({ aspek: e.target.value || null, urutan: null })}
      />

      {nilai.aspek ? (
        <div className="flex flex-col gap-1.5">
          <span aria-hidden="true" className="text-12 font-bold text-teks-2">
            Urutan aspek
          </span>
          <PilihanSegmen
            label="Urutan aspek"
            pilihan={PILIHAN_URUT_ASPEK}
            nilai={nilai.urutan}
            onPilih={(urutan) => ubah({ urutan })}
            className="self-start"
          />
        </div>
      ) : (
        <KolomPilihan
          label="Urutkan (tanpa aspek)"
          gayaLabel="filter"
          value={nilai.urutan}
          onChange={(e) => ubah({ urutan: e.target.value })}
        >
          <option value="rating">{labelUrutan('rating')}</option>
          <option value="ulasan">{labelUrutan('ulasan')}</option>
          <option value="terdekat" disabled={Boolean(alasan)}>
            {alasan ? `${labelUrutan('terdekat')} (${alasan})` : labelUrutan('terdekat')}
          </option>
        </KolomPilihan>
      )}

      <KolomPilihan
        label="Rating minimal"
        gayaLabel="filter"
        pilihan={PILIHAN_RATING}
        value={nilai.rating ? String(nilai.rating) : ''}
        onChange={(e) => ubah({ rating: e.target.value || null })}
      />
      <KolomPilihan
        label="Jam buka"
        gayaLabel="filter"
        pilihan={PILIHAN_BUKA}
        value={nilai.buka ?? ''}
        onChange={(e) => ubah({ buka: e.target.value || null })}
      />

      <div className="flex flex-col gap-1">
        <label
          htmlFor={idCukup}
          className={`flex min-h-11 items-center gap-2 rounded-isian border border-garis-isian bg-putih px-3 text-14 ${nilai.aspek ? 'cursor-pointer' : 'cursor-not-allowed bg-krem text-teks-2'}`}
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
          Cukup data (min. {BATAS_MINIMAL_ULASAN} ulasan per aspek)
        </label>
        {!nilai.aspek && (
          <p id={`${idCukup}-ket`} className="text-12 text-teks-2">
            Pilih aspek dulu.
          </p>
        )}
      </div>
    </div>
  );
};

export default FilterPencarian;

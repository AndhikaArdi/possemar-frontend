import { useId } from 'react';
import PilPilihan, { GAYA_PIL, PIL_KOSONG, PIL_TERISI } from '@components/PilPilihan';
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
      <PilPilihan
        label="Wilayah"
        pilihan={PILIHAN_WILAYAH}
        nilai={nilai.kecamatan ? String(nilai.kecamatan) : ''}
        onUbah={(v) => ubah({ kecamatan: v || null })}
      />
      <PilPilihan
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
        <PilPilihan
          label="Urutkan"
          labelAksesibel="Urutkan (tanpa aspek)"
          pilihan={pilihanUrut}
          nilai={nilai.urutan}
          bawaan="rating"
          onUbah={(v) => ubah({ urutan: v })}
        />
      )}
      <PilPilihan
        label="Rating minimal"
        pilihan={PILIHAN_RATING}
        nilai={nilai.rating ? String(nilai.rating) : ''}
        onUbah={(v) => ubah({ rating: v || null })}
      />
      <PilPilihan
        label="Jam buka"
        pilihan={PILIHAN_BUKA}
        nilai={nilai.buka ?? ''}
        onUbah={(v) => ubah({ buka: v || null })}
      />
      <label
        htmlFor={idCukup}
        title={nilai.aspek ? undefined : 'Pilih aspek dulu'}
        className={`${GAYA_PIL} h-9 px-3 ${!nilai.aspek ? 'cursor-not-allowed border-garis-isian bg-krem text-teks-2' : `cursor-pointer ${nilai.cukup ? PIL_TERISI : PIL_KOSONG}`}`}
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

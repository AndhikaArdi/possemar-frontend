import BatangSentimen from '@admin/components/BatangSentimen';
import { labelPendekAspek } from '@data/aspek';
import { TEKS_DATA_KURANG } from '@helpers/angkaAdmin';
import { angka, persen } from '@helpers/format';

const LEGENDA = [
  { label: 'Positif', warna: 'bg-data-positif' },
  { label: 'Netral', warna: 'bg-data-netral' },
  { label: 'Negatif', warna: 'bg-data-negatif' },
];

// "Aspek paling bermasalah" (2 no. 2): 10 aspek, urutan dari server (% negatif turun); klik →
// Analisis per Aspek dengan filter yang sama
const AspekBermasalah = ({ aspek, onPilih, onSemua }) => (
  <section
    aria-labelledby="judul-aspek-bermasalah"
    className="min-w-0 flex-[3_1_520px] rounded-kotak border border-garis bg-putih p-5"
  >
    <div className="flex flex-wrap items-baseline justify-between gap-3">
      <h2 id="judul-aspek-bermasalah" className="text-17 font-extrabold">
        Aspek paling bermasalah
      </h2>
      <button type="button" onClick={onSemua} className="text-14 font-bold text-sogan">
        Analisis per aspek →
      </button>
    </div>
    <p className="mt-1 mb-3 text-13 text-teks-2">
      Sebaran sentimen tiap aspek, diurutkan dari persentase sebutan negatif tertinggi.
    </p>
    <div aria-hidden="true" className="mb-3 flex flex-wrap gap-4 text-12 text-teks-isi">
      {LEGENDA.map((l) => (
        <span key={l.label} className="flex items-center gap-1.5">
          <span className={`size-3 rounded-[3px] ${l.warna}`} />
          {l.label}
        </span>
      ))}
    </div>
    <ul className="flex flex-col gap-1">
      {aspek.map((a) => (
        <li key={a.aspek}>
          <button
            type="button"
            onClick={() => onPilih(a.aspek)}
            className="grid min-h-9 w-full grid-cols-[minmax(110px,170px)_minmax(0,1fr)_auto] items-center gap-3 rounded-label px-1 text-left hover:bg-gading"
          >
            <span className="text-14 font-semibold">{labelPendekAspek(a.aspek)}</span>
            <BatangSentimen
              positif={a.positif}
              netral={a.netral}
              negatif={a.negatif}
              label={labelPendekAspek(a.aspek)}
            />
            <span className="text-right text-13 whitespace-nowrap">
              {a.persen_negatif === null ? (
                <span className="text-teks-2">{TEKS_DATA_KURANG}</span>
              ) : (
                <strong className="text-peringatan-teks-2">
                  {persen(a.persen_negatif)} negatif
                </strong>
              )}{' '}
              <span className="text-teks-2">· {angka(a.n)}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  </section>
);

export default AspekBermasalah;

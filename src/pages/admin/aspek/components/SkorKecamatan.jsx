import { TEKS_DATA_KURANG, adaData, urutkanDenganKurang } from '@helpers/angkaAdmin';
import { angka } from '@helpers/format';
import { warnaSkorData } from '@helpers/warnaData';

// "Skor per kecamatan" (2): batang horizontal, skor terendah di atas; n < 5 → "Data kurang"
// di bawah. Klik baris membuka kecamatan itu di Peta Wilayah (onPilih).
const SkorKecamatan = ({ daftar, onPilih }) => {
  const baris = urutkanDenganKurang(
    daftar.map((k) => ({ ...k, skor: adaData(k.skor, k.n) ? k.skor : null })),
    (k) => k.skor,
    'naik',
  );
  return (
    <section
      aria-labelledby="judul-skor-kecamatan"
      className="min-w-0 flex-[2_1_360px] rounded-kotak border border-garis bg-putih p-5"
    >
      <h2 id="judul-skor-kecamatan" className="mb-3 text-17 font-extrabold">
        Skor per kecamatan
      </h2>
      <ul className="flex flex-col gap-1">
        {baris.map((k) => {
          const ada = k.skor !== null;
          return (
            <li key={k.kecamatan_id}>
              <button
                type="button"
                onClick={() => onPilih(k.kecamatan_id)}
                aria-label={`${k.nama}: ${ada ? `skor ${angka(k.skor)}` : TEKS_DATA_KURANG}, ${angka(k.n)} sebutan. Buka di Peta Wilayah`}
                className="grid min-h-6 w-full grid-cols-[8rem_minmax(0,1fr)_5.5rem] items-center gap-2 rounded-label text-left text-13 hover:bg-gading"
              >
                <span className="truncate">{k.nama}</span>
                <span
                  aria-hidden="true"
                  className={`h-2.5 overflow-hidden rounded-[3px] ${ada ? 'bg-garis-pemisah' : 'latar-data-kurang'}`}
                >
                  {ada && (
                    <span
                      className="block h-full"
                      style={{ width: `${k.skor}%`, backgroundColor: warnaSkorData(k.skor) }}
                    />
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className={`text-right tabular-nums ${ada ? 'font-bold' : 'text-12 text-teks-2'}`}
                >
                  {ada ? angka(k.skor) : TEKS_DATA_KURANG}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default SkorKecamatan;

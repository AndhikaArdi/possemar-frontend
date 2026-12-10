import { labelPendekAspek } from '@data/aspek';
import { TEKS_DATA_KURANG, adaData } from '@helpers/angkaAdmin';
import { angka } from '@helpers/format';
import { warnaSkorData } from '@helpers/warnaData';

const Selisih = ({ skor, pembanding, labelPembanding }) => {
  if (!adaData(pembanding)) return <span className="text-teks-2">–</span>;
  const s = Math.round(skor - pembanding);
  const warna = s > 0 ? 'text-data-positif' : s < 0 ? 'text-peringatan-teks-2' : 'text-teks-2';
  const kalimat =
    s === 0
      ? `sama dengan ${labelPembanding}`
      : `${Math.abs(s)} poin ${s > 0 ? 'di atas' : 'di bawah'} ${labelPembanding}`;
  return (
    <span className={`relative font-bold ${warna}`}>
      <span aria-hidden="true">{s > 0 ? `+${s}` : s < 0 ? `−${Math.abs(s)}` : '0'}</span>
      <span className="sr-only">{kalimat}</span>
    </span>
  );
};

// Profil skor 10 aspek satu wilayah atau kantor pos, dengan garis pembanding (rata-rata kota
// atau kecamatan). baris: [{aspek, skor, n, pembanding}] — skor/pembanding 0–100 atau null.
const ProfilAspek = ({
  judul,
  baris,
  labelPembanding = 'rata-rata kota',
  judulSelisih = 'vs kota',
}) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-baseline justify-between text-12 text-teks-2">
      <span>
        {judul} (garis = {labelPembanding})
      </span>
      <span>{judulSelisih}</span>
    </div>
    <ul className="relative flex flex-col gap-1">
      {baris.map((b) => {
        const ada = adaData(b.skor, b.n);
        const label = labelPendekAspek(b.aspek);
        return (
          <li
            key={b.aspek}
            className="grid grid-cols-[minmax(7rem,9rem)_1fr_2.5rem_3rem] items-center gap-3 text-14"
          >
            <span className="truncate">{label}</span>
            <span
              className={`relative h-2.5 rounded-full ${ada ? 'bg-garis-pemisah' : 'latar-data-kurang'}`}
              aria-hidden="true"
            >
              {ada && (
                <span
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{ width: `${b.skor}%`, backgroundColor: warnaSkorData(b.skor) }}
                />
              )}
              {adaData(b.pembanding) && (
                <span
                  className="absolute -inset-y-1 w-0.5 rounded-full bg-gelap"
                  style={{ left: `calc(${b.pembanding}% - 1px)` }}
                />
              )}
            </span>
            {ada ? (
              <>
                <span className="text-right font-bold tabular-nums">
                  <span className="sr-only">{label}: skor </span>
                  {angka(b.skor)}
                </span>
                <span className="text-right tabular-nums">
                  <Selisih
                    skor={b.skor}
                    pembanding={b.pembanding}
                    labelPembanding={labelPembanding}
                  />
                </span>
              </>
            ) : (
              <span className="col-span-2 text-right text-12 font-semibold text-teks-2">
                {TEKS_DATA_KURANG}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  </div>
);

export default ProfilAspek;

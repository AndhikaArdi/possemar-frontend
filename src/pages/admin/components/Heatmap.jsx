import { ASPEK } from '@data/aspek';
import { BATAS_MINIMAL_ULASAN } from '@data/batas';
import { TEKS_DATA_KURANG, adaData } from '@helpers/angkaAdmin';
import { angka } from '@helpers/format';
import { WARNA_DATA, teksDiAtas, warnaSkorData } from '@helpers/warnaData';

const KOLOM_ASPEK = ASPEK.map((a) => ({ kode: a.kode, label: a.labelPendek }));

const Legenda = () => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-12 text-teks-2">
    <span className="flex items-center gap-2">
      Skor rendah
      <span
        aria-hidden="true"
        className="h-2.5 w-40 rounded-full"
        style={{
          backgroundImage: `linear-gradient(to right, ${WARNA_DATA.ujungNegatif}, ${WARNA_DATA.tengah}, ${WARNA_DATA.positif})`,
        }}
      />
      Skor tinggi (lebih baik)
    </span>
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="latar-data-kurang size-3.5 rounded-lencana" />
      {TEKS_DATA_KURANG} (&lt; {BATAS_MINIMAL_ULASAN})
    </span>
  </div>
);

const Sel = ({ nama, kolom, data, ringkas, onPilih }) => {
  const ada = adaData(data?.skor, data?.n);
  const latar = ada ? warnaSkorData(data.skor) : null;
  const uraian = ada
    ? `${nama}, ${kolom.label}: ${angka(data.skor)} (${angka(data.n)} sebutan)`
    : `${nama}, ${kolom.label}: ${TEKS_DATA_KURANG}`;
  const isi = ada ? angka(data.skor) : <span className="sr-only">{TEKS_DATA_KURANG}</span>;
  const kelas = `flex w-full items-center justify-center rounded-lencana font-bold tabular-nums ${ringkas ? 'h-7 text-12' : 'h-8 text-13'} ${ada ? '' : 'latar-data-kurang'}`;
  const gaya = ada ? { backgroundColor: latar, color: teksDiAtas(latar) } : undefined;
  return (
    <td className="p-0" data-skor={ada ? data.skor : undefined}>
      {onPilih ? (
        <button
          type="button"
          className={`${kelas} cursor-pointer hover:outline-2 hover:outline-gelap`}
          style={gaya}
          aria-label={uraian}
          onClick={onPilih}
        >
          <span aria-hidden="true">{ada ? angka(data.skor) : ''}</span>
        </button>
      ) : (
        <span className={kelas} style={gaya} title={uraian}>
          {isi}
        </span>
      )}
    </td>
  );
};

// Tabel warna kecamatan × aspek (sisi_admin.md 6–7). Warna sel = skala skor divergen, warna
// angka dipilih otomatis (PA-05). Sel di bawah 5 sebutan bergaris + "Data kurang".
// baris: [{id, nama, aspek: [{aspek, skor, n}]}] (A-20 heatmap / A-22 kecamatan, id dipetakan).
const Heatmap = ({
  judul,
  baris,
  kolom = KOLOM_ASPEK,
  terpilih = null,
  onPilihBaris,
  onPilihSel,
  ringkas = false,
  legenda = true,
}) => (
  <div className="flex flex-col gap-3">
    <div className="relative overflow-x-auto">
      <table
        className={`w-full table-fixed border-separate border-spacing-[3px] ${ringkas ? 'min-w-[720px]' : 'min-w-[960px]'}`}
      >
        <caption className="sr-only">{judul}</caption>
        <colgroup>
          <col className={ringkas ? 'w-36' : 'w-44'} />
          {kolom.map((k) => (
            <col key={k.kode} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th
              scope="col"
              className="px-2 pb-1.5 text-left align-bottom text-12 font-semibold text-teks-2"
            >
              Kecamatan
            </th>
            {kolom.map((k) => (
              <th
                key={k.kode}
                scope="col"
                className="px-0.5 pb-1.5 text-center align-bottom text-12 leading-tight font-semibold text-teks-2"
              >
                {k.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {baris.map((b) => {
            const peta = new Map(b.aspek.map((a) => [a.aspek, a]));
            const dipilih = b.id === terpilih;
            return (
              <tr key={b.id}>
                <th scope="row" className="p-0 text-left">
                  {onPilihBaris ? (
                    <button
                      type="button"
                      aria-pressed={dipilih}
                      onClick={() => onPilihBaris(b.id)}
                      className={`flex w-full items-center truncate rounded-lencana px-2 text-left text-13 font-semibold ${ringkas ? 'h-7' : 'h-8'} ${dipilih ? 'bg-gelap text-putih' : 'hover:bg-garis-pemisah'}`}
                    >
                      {b.nama}
                    </button>
                  ) : (
                    <span className="block truncate px-2 text-13 font-semibold">{b.nama}</span>
                  )}
                </th>
                {kolom.map((k) => (
                  <Sel
                    key={k.kode}
                    nama={b.nama}
                    kolom={k}
                    data={peta.get(k.kode)}
                    ringkas={ringkas}
                    onPilih={onPilihSel ? () => onPilihSel({ id: b.id, aspek: k.kode }) : undefined}
                  />
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    {legenda && <Legenda />}
  </div>
);

export default Heatmap;

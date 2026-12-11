import { ASPEK } from '@data/aspek';
import { BATAS_MINIMAL_ULASAN } from '@data/batas';
import { TEKS_DATA_KURANG, adaData } from '@helpers/angkaAdmin';
import { angka, persen } from '@helpers/format';
import { WARNA_DATA, teksDiAtas, warnaPersenNegatif, warnaSkorData } from '@helpers/warnaData';

const KOLOM_ASPEK = ASPEK.map((a) => ({ kode: a.kode, label: a.labelPendek }));

const Legenda = ({ isi }) => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-12 text-teks-2">
    {isi === 'negatif' ? (
      <span className="flex items-center gap-2">
        0%
        <span
          aria-hidden="true"
          className="h-2.5 w-40 rounded-full"
          style={{
            backgroundImage: `linear-gradient(to right, ${WARNA_DATA.tengah}, ${WARNA_DATA.negatif})`,
          }}
        />
        60% atau lebih · lebih tinggi = lebih buruk
      </span>
    ) : (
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
    )}
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="latar-data-kurang size-3.5 rounded-lencana" />
      {TEKS_DATA_KURANG} (&lt; {BATAS_MINIMAL_ULASAN})
    </span>
  </div>
);

const Sel = ({ nama, kolom, data, ringkas, onPilih, isiSel, dipilih }) => {
  const negatif = isiSel === 'negatif';
  const nilai = negatif ? data?.persen_negatif : data?.skor;
  const ada = adaData(nilai, data?.n);
  const latar = ada ? (negatif ? warnaPersenNegatif(nilai) : warnaSkorData(nilai)) : null;
  const teks = ada ? (negatif ? persen(nilai) : angka(nilai)) : '';
  const uraian = ada
    ? `${nama}, ${kolom.label}: ${negatif ? `${teks} sebutan negatif` : teks} (${angka(data.n)} sebutan)`
    : `${nama}, ${kolom.label}: ${TEKS_DATA_KURANG}`;
  const isi = ada ? teks : <span className="sr-only">{TEKS_DATA_KURANG}</span>;
  const kelas = `flex w-full items-center justify-center rounded-lencana font-bold tabular-nums ${ringkas ? 'h-7 text-12' : 'h-8 text-13'} ${ada ? '' : 'latar-data-kurang'} ${dipilih ? 'outline-2 outline-offset-1 outline-gelap' : ''}`;
  const gaya = ada ? { backgroundColor: latar, color: teksDiAtas(latar) } : undefined;
  return (
    <td className="p-0" data-skor={ada ? nilai : undefined}>
      {onPilih ? (
        <button
          type="button"
          className={`${kelas} cursor-pointer hover:outline-2 hover:outline-gelap`}
          style={gaya}
          aria-label={uraian}
          aria-pressed={dipilih}
          onClick={onPilih}
        >
          <span aria-hidden="true">{teks}</span>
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
// baris: [{id, nama, aspek: [{aspek, skor, n, persen_negatif?}]}] (A-20 heatmap / A-22 kecamatan).
// isi: 'skor' | 'negatif' (% sebutan negatif). urut {kunci: 'nama' | kode, arah} + onUrut: judul
// kolom menjadi tombol pengurut (aria-sort); urutan baris disiapkan pemanggil. selTerpilih {id, aspek}.
const KepalaUrut = ({ kunci, urut, onUrut, rata, children }) => {
  const aktif = urut?.kunci === kunci;
  const kelas = `px-0.5 pb-1.5 align-bottom text-12 leading-tight font-semibold text-teks-2 ${rata}`;
  if (!onUrut) {
    return (
      <th scope="col" className={kelas}>
        {children}
      </th>
    );
  }
  return (
    <th
      scope="col"
      className={kelas}
      aria-sort={aktif ? (urut.arah === 'naik' ? 'ascending' : 'descending') : undefined}
    >
      <button
        type="button"
        onClick={() => onUrut(kunci)}
        className={`inline-flex items-end gap-0.5 rounded-label px-1 hover:text-teks ${aktif ? 'text-teks' : ''}`}
      >
        {children}
        <span aria-hidden="true">{aktif ? (urut.arah === 'naik' ? '↑' : '↓') : ''}</span>
      </button>
    </th>
  );
};

const Heatmap = ({
  judul,
  baris,
  kolom = KOLOM_ASPEK,
  terpilih = null,
  selTerpilih = null,
  onPilihBaris,
  onPilihSel,
  ringkas = false,
  legenda = true,
  isi = 'skor',
  urut = null,
  onUrut,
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
            <KepalaUrut kunci="nama" urut={urut} onUrut={onUrut} rata="pl-2 text-left">
              Kecamatan
            </KepalaUrut>
            {kolom.map((k) => (
              <KepalaUrut
                key={k.kode}
                kunci={k.kode}
                urut={urut}
                onUrut={onUrut}
                rata="text-center"
              >
                {k.label}
              </KepalaUrut>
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
                    isiSel={isi}
                    dipilih={selTerpilih?.id === b.id && selTerpilih?.aspek === k.kode}
                    onPilih={onPilihSel ? () => onPilihSel({ id: b.id, aspek: k.kode }) : undefined}
                  />
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    {legenda && <Legenda isi={isi} />}
  </div>
);

export default Heatmap;

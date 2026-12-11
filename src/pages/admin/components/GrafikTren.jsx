import {
  TEKS_DATA_KURANG,
  batasAtasSumbu,
  labelBulan,
  nilaiTren,
  segmenGaris,
} from '@helpers/angkaAdmin';
import { angka, persen } from '@helpers/format';
import { WARNA_DATA } from '@helpers/warnaData';

const LEBAR = 640;
const KIRI = 40;
const ATAS = 10;
const BAWAH = 24;

const TUMPUK = [
  { kunci: 'positif', label: 'Positif', warna: WARNA_DATA.positif },
  { kunci: 'netral', label: 'Netral', warna: WARNA_DATA.netral },
  { kunci: 'negatif', label: 'Negatif', warna: WARNA_DATA.negatif },
];

const WARNA_BATANG = '#e6dfd3'; // token garis: batang jumlah ulasan di belakang garis

const Legenda = ({ garis, batang, tumpuk }) => (
  <div aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-12 text-teks-2">
    {tumpuk &&
      TUMPUK.map((t) => (
        <span key={t.kunci} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-[2px]" style={{ backgroundColor: t.warna }} />
          {t.label}
        </span>
      ))}
    {garis && (
      <span className="flex items-center gap-1.5">
        <span
          className="h-0.5 w-4 rounded-full"
          style={{ backgroundColor: garis.warna ?? WARNA_DATA.negatif }}
        />
        {garis.label}
      </span>
    )}
    {batang && (
      <span className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-[2px]" style={{ backgroundColor: WARNA_BATANG }} />
        {batang.label}
      </span>
    )}
  </div>
);

// Tren bulanan (fitur_admin_data_analitik.md 4). Bulan dengan n < 5 tidak punya titik garis:
// garis terputus, bukan turun ke nol. Bulan pertama yang tidak penuh diberi tanda *.
// garis: {kunci, label, format?, maks?, warna?} · batang: {kunci, label} · tumpuk: positif/netral/negatif.
// ringkas: tanpa sumbu dan legenda (garis kecil di panel).
const GrafikTren = ({
  judul,
  titik,
  garis = null,
  batang = null,
  tumpuk = false,
  ringkas = false,
  tinggi = ringkas ? 64 : 220,
  catatan,
}) => {
  const format = garis?.format ?? ((v) => persen(v));
  const warnaGaris = garis?.warna ?? WARNA_DATA.negatif;
  const kiri = ringkas ? 4 : KIRI;
  const bawah = ringkas ? 4 : BAWAH;
  const atas = ringkas ? 4 : ATAS;
  const tinggiPlot = tinggi - atas - bawah;
  const slot = (LEBAR - kiri - (ringkas ? 4 : 0)) / Math.max(titik.length, 1);
  const tengahX = (i) => kiri + slot * i + slot / 2;

  const nilaiGaris = garis ? titik.map((t) => nilaiTren(t, garis.kunci)) : [];
  const maksGaris = garis ? (garis.maks ?? batasAtasSumbu(nilaiGaris)) : 1;
  const yGaris = (v) => atas + tinggiPlot - (v / maksGaris) * tinggiPlot;

  const totalBatang = titik.map((t) =>
    tumpuk
      ? TUMPUK.reduce((s, b) => s + (t[b.kunci] ?? 0), 0)
      : batang
        ? (t[batang.kunci] ?? 0)
        : 0,
  );
  // Tanpa garis, batang (tunggal atau bertumpuk) punya sumbu sendiri (kelipatan 10) agar bisa dibaca
  const sumbuBatang = !garis && (batang || tumpuk) && !ringkas;
  const maksBatang = sumbuBatang ? batasAtasSumbu(totalBatang) : Math.max(1, ...totalBatang);
  const tinggiBatang = (v) => (v / maksBatang) * tinggiPlot;
  const lebarBatang = slot * (ringkas ? 0.5 : 0.62);
  const adaSebagian = titik.some((t) => t.sebagian);
  const adaKurang = garis !== null && nilaiGaris.some((v) => v === null);

  return (
    <figure className="relative flex min-w-0 flex-col gap-2">
      {!ringkas && <Legenda garis={garis} batang={batang} tumpuk={tumpuk} />}
      <svg
        viewBox={`0 0 ${LEBAR} ${tinggi}`}
        className="h-auto w-full overflow-visible"
        aria-hidden="true"
        data-grafik="tren"
      >
        {(garis || sumbuBatang) &&
          !ringkas &&
          [0, 0.5, 1].map((f) => {
            const y = garis ? yGaris(maksGaris * f) : atas + tinggiPlot - f * tinggiPlot;
            return (
              <g key={f}>
                <line x1={kiri} x2={LEBAR} y1={y} y2={y} stroke="#f1ece3" />
                <text x={kiri - 8} y={y + 4} textAnchor="end" className="fill-teks-2 text-[11px]">
                  {garis ? format(maksGaris * f) : angka(maksBatang * f)}
                </text>
              </g>
            );
          })}

        {titik.map((t, i) => {
          const x = tengahX(i) - lebarBatang / 2;
          const dasar = atas + tinggiPlot;
          if (tumpuk) {
            let y = dasar;
            return (
              <g key={t.bulan}>
                {TUMPUK.map((b) => {
                  const h = tinggiBatang(t[b.kunci] ?? 0);
                  y -= h;
                  return h > 0 ? (
                    <rect key={b.kunci} x={x} y={y} width={lebarBatang} height={h} fill={b.warna} />
                  ) : null;
                })}
              </g>
            );
          }
          if (!batang) return null;
          const h = tinggiBatang(totalBatang[i]);
          return h > 0 ? (
            <rect
              key={t.bulan}
              x={x}
              y={dasar - h}
              width={lebarBatang}
              height={h}
              rx="2"
              fill={WARNA_BATANG}
            />
          ) : null;
        })}

        {garis &&
          segmenGaris(nilaiGaris).map((seg) =>
            seg.length === 1 ? (
              <circle
                key={seg[0]}
                data-segmen="titik"
                cx={tengahX(seg[0])}
                cy={yGaris(nilaiGaris[seg[0]])}
                r="3.5"
                fill={warnaGaris}
              />
            ) : (
              <polyline
                key={seg[0]}
                data-segmen="garis"
                points={seg.map((i) => `${tengahX(i)},${yGaris(nilaiGaris[i])}`).join(' ')}
                fill="none"
                stroke={warnaGaris}
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ),
          )}

        {!ringkas &&
          titik.map((t, i) => (
            <text
              key={t.bulan}
              x={tengahX(i)}
              y={tinggi - 6}
              textAnchor="middle"
              className="fill-teks-2 text-[11px]"
            >
              {labelBulan(t.bulan)}
              {t.sebagian ? '*' : ''}
            </text>
          ))}
      </svg>

      {/* Data yang sama untuk pembaca layar */}
      <table className="sr-only">
        <caption>{judul}</caption>
        <thead>
          <tr>
            <th scope="col">Bulan</th>
            {tumpuk &&
              TUMPUK.map((b) => (
                <th key={b.kunci} scope="col">
                  {b.label}
                </th>
              ))}
            {batang && <th scope="col">{batang.label}</th>}
            {garis && <th scope="col">{garis.label}</th>}
          </tr>
        </thead>
        <tbody>
          {titik.map((t, i) => (
            <tr key={t.bulan}>
              <th scope="row">
                {labelBulan(t.bulan, true)}
                {t.sebagian ? ' (sebagian)' : ''}
              </th>
              {tumpuk && TUMPUK.map((b) => <td key={b.kunci}>{angka(t[b.kunci])}</td>)}
              {batang && <td>{angka(t[batang.kunci])}</td>}
              {garis && (
                <td>{nilaiGaris[i] === null ? TEKS_DATA_KURANG : format(nilaiGaris[i])}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {!ringkas && (adaSebagian || adaKurang || catatan) && (
        <figcaption className="text-12 text-teks-2">
          {adaSebagian && <span className="block">* Bulan pertama hanya sebagian periode.</span>}
          {adaKurang && (
            <span className="block">
              Garis terputus = bulan dengan data kurang (&lt; 5), bukan nol.
            </span>
          )}
          {catatan && <span className="block">{catatan}</span>}
        </figcaption>
      )}
    </figure>
  );
};

export default GrafikTren;

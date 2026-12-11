import { useState } from 'react';
import { angka, tanggalPendek, usd } from '@helpers/format';

const L = 56;
const R = 12;
const W = 640;
const GARIS = { atas: 14, bawah: 104 };
const BATANG = { atas: 136, bawah: 206 };
const Y_TANGGAL = 224;
const Y_BIAYA = 240;
const H = 250;

const tanggalSingkat = (iso) => tanggalPendek(iso).replace(/ \d{4}$/, '');

// Perkembangan data per run Perbarui Data (A-86; fitur_admin_pembaruan_data.md 4). Dua panel
// bersumbu sendiri (jumlah ulasan dan perubahan per run berbeda skala), biaya sebagai baris angka.
// Arahkan/fokus kolom → ringkasan run di atas grafik; klik → detail run. Tabel tersembunyi untuk
// pembaca layar.
const GrafikPerkembangan = ({ data, terpilih, onPilih }) => {
  const [aktif, setAktif] = useState(null);
  if (data.length === 0) {
    return (
      <p className="text-14 text-teks-2">
        Grafik muncul setelah ada run Perbarui Data yang selesai.
      </p>
    );
  }
  const n = data.length;
  const langkah = (W - L - R) / n;
  const x = (i) => L + langkah * (i + 0.5);
  const tampil = data.map((d) => d.ulasan_google_tampil);
  const min = Math.min(...tampil);
  const maks = Math.max(...tampil);
  const jarak = maks - min || Math.max(1, maks * 0.1);
  const bawah = min - jarak * 0.15;
  const atas = maks + jarak * 0.15;
  const yGaris = (v) => GARIS.bawah - ((v - bawah) / (atas - bawah)) * (GARIS.bawah - GARIS.atas);
  const maksBatang = Math.max(1, ...data.map((d) => Math.max(d.review_baru, d.review_hilang)));
  const tinggi = (v) => (v / maksBatang) * (BATANG.bawah - BATANG.atas);
  const lebar = Math.min(16, langkah / 4);
  const indeksAktif = aktif ?? n - 1;
  const d = data[indeksAktif];

  return (
    <div className="flex flex-col gap-2">
      <p className="text-13 text-teks-isi" aria-live="polite">
        <strong>{tanggalPendek(d.selesai)}</strong> · {angka(d.ulasan_google_tampil)} ulasan Google
        tampil · +{angka(d.review_baru)} baru · {angka(d.review_hilang)} hilang · biaya{' '}
        {usd(d.biaya_usd)}
      </p>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-12 text-teks-2" aria-hidden="true">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full bg-data-positif" /> Ulasan Google tampil
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-data-positif" /> Review baru
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-data-negatif" /> Hilang
        </span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full"
        aria-hidden="true"
        onMouseLeave={() => setAktif(null)}
      >
        {data.map((r, i) =>
          r.pekerjaan_id === terpilih || i === aktif ? (
            <rect
              key={`latar-${r.pekerjaan_id}`}
              x={x(i) - langkah / 2}
              y={4}
              width={langkah}
              height={H - 8}
              rx={6}
              className={r.pekerjaan_id === terpilih ? 'fill-kuning/60' : 'fill-gading'}
            />
          ) : null,
        )}

        <text x={4} y={GARIS.atas + 4} className="fill-teks-2 text-[11px]">
          {angka(atas)}
        </text>
        <text x={4} y={GARIS.bawah} className="fill-teks-2 text-[11px]">
          {angka(bawah)}
        </text>
        <line x1={L} x2={W - R} y1={GARIS.bawah} y2={GARIS.bawah} className="stroke-garis" />
        <polyline
          points={data.map((r, i) => `${x(i)},${yGaris(r.ulasan_google_tampil)}`).join(' ')}
          fill="none"
          strokeWidth="2"
          strokeLinejoin="round"
          className="stroke-data-positif"
        />
        {data.map((r, i) => (
          <circle
            key={`titik-${r.pekerjaan_id}`}
            cx={x(i)}
            cy={yGaris(r.ulasan_google_tampil)}
            r={4}
            strokeWidth="2"
            className="fill-data-positif stroke-putih"
          />
        ))}

        <text x={4} y={BATANG.atas + 4} className="fill-teks-2 text-[11px]">
          {angka(maksBatang)}
        </text>
        <text x={4} y={BATANG.bawah} className="fill-teks-2 text-[11px]">
          0
        </text>
        <line x1={L} x2={W - R} y1={BATANG.bawah} y2={BATANG.bawah} className="stroke-garis" />
        {data.map((r, i) => (
          <g key={`batang-${r.pekerjaan_id}`}>
            <rect
              x={x(i) - lebar - 1}
              y={BATANG.bawah - tinggi(r.review_baru)}
              width={lebar}
              height={tinggi(r.review_baru)}
              rx={2}
              className="fill-data-positif"
            />
            <rect
              x={x(i) + 1}
              y={BATANG.bawah - tinggi(r.review_hilang)}
              width={lebar}
              height={tinggi(r.review_hilang)}
              rx={2}
              className="fill-data-negatif"
            />
            <text x={x(i)} y={Y_TANGGAL} textAnchor="middle" className="fill-teks-2 text-[11px]">
              {tanggalSingkat(r.selesai)}
            </text>
            <text x={x(i)} y={Y_BIAYA} textAnchor="middle" className="fill-teks-2 text-[11px]">
              {usd(r.biaya_usd)}
            </text>
          </g>
        ))}

        {data.map((r, i) => (
          <rect
            key={`sasaran-${r.pekerjaan_id}`}
            x={x(i) - langkah / 2}
            y={0}
            width={langkah}
            height={H}
            fill="transparent"
            className="cursor-pointer"
            onMouseEnter={() => setAktif(i)}
            onClick={() => onPilih(r.pekerjaan_id)}
          />
        ))}
      </svg>
      <table className="sr-only">
        <caption>Perkembangan data per run Perbarui Data</caption>
        <thead>
          <tr>
            <th scope="col">Run selesai</th>
            <th scope="col">Ulasan Google tampil</th>
            <th scope="col">Review baru</th>
            <th scope="col">Hilang</th>
            <th scope="col">Biaya</th>
          </tr>
        </thead>
        <tbody>
          {data.map((r) => (
            <tr key={r.pekerjaan_id}>
              <th scope="row">{tanggalPendek(r.selesai)}</th>
              <td>{angka(r.ulasan_google_tampil)}</td>
              <td>{angka(r.review_baru)}</td>
              <td>{angka(r.review_hilang)}</td>
              <td>{usd(r.biaya_usd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default GrafikPerkembangan;

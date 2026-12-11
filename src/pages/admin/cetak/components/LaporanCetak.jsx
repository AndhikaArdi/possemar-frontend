import BatangSentimen from '@admin/components/BatangSentimen';
import GrafikTren from '@admin/components/GrafikTren';
import KartuKpi from '@admin/components/KartuKpi';
import Logo from '@components/Logo';
import { labelPendekAspek } from '@data/aspek';
import { LABEL_WILAYAH_PDF } from '@data/ekspor';
import { TEKS_DATA_KURANG, adaData } from '@helpers/angkaAdmin';
import { kalimatRingkasan } from '@helpers/ekspor';
import { angka, tanggalPendek } from '@helpers/format';
import { LABEL_SUMBER_ULASAN } from '@helpers/jelajahUlasan';
import { labelBulan, labelRentang } from '@helpers/rentangPeriode';
import WilayahCetak from './WilayahCetak';

const LABEL_SUMBER = { semua: 'semua sumber', google: 'Google', web: 'Web' };
const H2 = 'mb-2 text-15 font-extrabold';
const SEL = 'border-b border-garis-pemisah py-1.5 pr-2';

const Bagian = ({ judul, children, pecahSebelum = false }) => (
  <section
    className={`bagian-cetak flex flex-col gap-2 ${pecahSebelum ? 'print:break-before-page' : ''}`}
  >
    <h2 className={H2}>{judul}</h2>
    {children}
  </section>
);

// Isi laporan PDF (fitur_admin_ekspor.md 3): sampul selalu ada, bagian lain menurut `bagian`.
// Komponen grafik sama dengan layar dashboard; angka dari A-28.
const LaporanCetak = ({ data, bagian }) => {
  const { info, kpi } = data;
  const f = info.filter;
  const kalimat = kalimatRingkasan(data);
  const contoh = data.contoh_negatif.filter((c) => c.ulasan.length > 0);
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3 border-b-2 border-gelap pb-2">
          <Logo ikon={false} />
          <span className="text-12 text-teks-2">
            Dibuat {tanggalPendek(info.dibuat_pada)} · {info.pembuat}
          </span>
        </div>
        <h1 className="text-22 leading-tight font-extrabold">
          Laporan Analisis Ulasan Kantor Pos · {info.label_cakupan}
        </h1>
        <p className="text-13 text-teks-2">
          Periode {labelRentang(f)} · {LABEL_SUMBER[f.sumber] ?? f.sumber} · data diperbarui{' '}
          {tanggalPendek(info.data_diperbarui_pada)} · versi analisis {info.versi_analisis}
        </p>
      </header>

      {bagian.has('ringkasan') && (
        <section className="bagian-cetak flex flex-col gap-3">
          {kalimat.length > 0 && (
            <p className="rounded-isian border border-pengganti bg-gading px-4 py-3 text-13 leading-relaxed">
              <strong>Ringkasan.</strong> {kalimat.join(' ')}
            </p>
          )}
          <div className="grid grid-cols-3 gap-3">
            <KartuKpi label="Rating" angka={kpi.rating_rata} jenis="rating" varian="sisip" />
            <KartuKpi label="Ulasan" angka={kpi.ulasan_periode} varian="sisip" />
            <KartuKpi label="% negatif" angka={kpi.persen_negatif} jenis="persen" varian="sisip" />
          </div>
        </section>
      )}

      {bagian.has('aspek') && (
        <Bagian judul="Skor per aspek">
          <table className="w-full text-13">
            <thead className="text-left text-12 text-teks-2">
              <tr>
                <th className={SEL}>Aspek</th>
                <th className={`${SEL} w-[45%]`}>Positif · netral · negatif</th>
                <th className={`${SEL} text-right`}>Skor</th>
                <th className={`${SEL} text-right`}>Sebutan</th>
              </tr>
            </thead>
            <tbody>
              {data.aspek.map((a) => (
                <tr key={a.aspek}>
                  <td className={SEL}>{labelPendekAspek(a.aspek)}</td>
                  <td className={SEL}>
                    <BatangSentimen
                      positif={a.positif}
                      netral={a.netral}
                      negatif={a.negatif}
                      label={labelPendekAspek(a.aspek)}
                    />
                  </td>
                  <td className={`${SEL} text-right font-bold`}>
                    {adaData(a.skor, a.n) ? angka(a.skor) : TEKS_DATA_KURANG}
                  </td>
                  <td className={`${SEL} text-right`}>{angka(a.n)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Bagian>
      )}

      {bagian.has('wilayah') && (
        <Bagian judul={LABEL_WILAYAH_PDF[info.cakupan]}>
          <WilayahCetak info={info} wilayah={data.wilayah} />
        </Bagian>
      )}

      {bagian.has('perhatian') && (
        <Bagian judul="Kantor pos dan wilayah perlu perhatian">
          {data.perlu_perhatian.length === 0 ? (
            <p className="text-13 text-teks-2">Tidak ada yang perlu perhatian di periode ini.</p>
          ) : (
            <table className="w-full text-13">
              <thead className="text-left text-12 text-teks-2">
                <tr>
                  <th className={SEL}>Wilayah / kantor pos</th>
                  <th className={SEL}>Aspek</th>
                  <th className={`${SEL} text-right`}>Skor</th>
                  <th className={`${SEL} text-right`}>Perubahan</th>
                  <th className={`${SEL} text-right`}>Sebutan</th>
                </tr>
              </thead>
              <tbody>
                {data.perlu_perhatian.map((p) => (
                  <tr key={`${p.jenis}-${p.id}-${p.aspek}`}>
                    <td className={SEL}>{p.jenis === 'kecamatan' ? `Kec. ${p.nama}` : p.nama}</td>
                    <td className={SEL}>{labelPendekAspek(p.aspek)}</td>
                    <td className={`${SEL} text-right font-bold`}>{angka(p.skor)}</td>
                    <td className={`${SEL} text-right`}>
                      {p.perubahan === null
                        ? '–'
                        : `${p.perubahan > 0 ? '+' : ''}${angka(p.perubahan)}`}
                    </td>
                    <td className={`${SEL} text-right`}>{angka(p.n)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Bagian>
      )}

      {bagian.has('tren') && (
        <Bagian judul="Tren bulanan">
          <GrafikTren
            judul="% sebutan negatif per bulan"
            titik={data.tren}
            garis={{ kunci: 'persen_negatif', label: '% sebutan negatif' }}
            tinggi={170}
          />
          <GrafikTren
            judul="Jumlah ulasan per bulan"
            titik={data.tren}
            batang={{ kunci: 'jumlah_ulasan', label: 'Jumlah ulasan' }}
            tinggi={120}
          />
        </Bagian>
      )}

      {bagian.has('contoh') && (
        <Bagian judul="Contoh ulasan negatif per aspek" pecahSebelum>
          {contoh.length === 0 && (
            <p className="text-13 text-teks-2">Tidak ada ulasan negatif di periode ini.</p>
          )}
          {contoh.map((c) => (
            <div key={c.aspek} className="bagian-cetak flex flex-col gap-2">
              <h3 className="text-14 font-extrabold">{labelPendekAspek(c.aspek)}</h3>
              {c.ulasan.map((u) => (
                <blockquote key={u.id} className="rounded-isian bg-gading px-3.5 py-2.5 text-13">
                  <p className="text-12 text-teks-2">
                    {u.kantor.nama} · {LABEL_SUMBER_ULASAN[u.sumber] ?? u.sumber} ·{' '}
                    {labelBulan(u.tanggal_ulasan.slice(0, 7))}
                  </p>
                  <p>“{u.teks}”</p>
                </blockquote>
              ))}
            </div>
          ))}
        </Bagian>
      )}

      {bagian.has('metode') && (
        <Bagian judul="Catatan metode dan keterbatasan">
          <ul className="list-disc pl-5 text-13 leading-relaxed">
            <li>
              Skor 0–100 dari sebutan positif, netral, dan negatif; tampil bila minimal 5 sebutan.
            </li>
            <li>Urutan memakai rata-rata berbobot terhadap rata-rata kota.</li>
            <li>Label aspek otomatis dari model {info.versi_analisis}; bisa keliru.</li>
            <li>Ulasan Google maksimal 500 terbaru per kantor pos.</li>
            <li>Hasil pada ulasan web belum divalidasi.</li>
            <li>Nama penulis ulasan tidak dicantumkan.</li>
          </ul>
        </Bagian>
      )}
    </div>
  );
};

export default LaporanCetak;

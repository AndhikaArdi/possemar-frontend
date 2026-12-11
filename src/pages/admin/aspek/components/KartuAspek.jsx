import KartuKpi from '@admin/components/KartuKpi';
import { ASPEK_LAINNYA } from '@data/aspek';
import { teksNilai } from '@helpers/angkaAdmin';
import { angka } from '@helpers/format';

const teksSkor = (s) => teksNilai(s.skor, 'skor', s.n) ?? '–';

// Kartu atas (fitur_admin_analisis_aspek.md 1–2): Definisi dan Cakupan apa adanya dari
// daftar_11_aspek.md (lewat src/data/aspek.js), kode aspek, dan 4 KPI. `lainnya`: cakupan berupa
// daftar, catatan "isi campuran", tanpa peringkat (A-24: null).
const KartuAspek = ({ aspek, kpi, perSumber }) => {
  const lainnya = aspek.kode === ASPEK_LAINNYA.kode;
  return (
    <section
      aria-labelledby="judul-aspek"
      className="flex flex-wrap items-center gap-5 rounded-kotak border border-garis bg-putih px-5 py-[18px]"
    >
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-2">
        <h2 id="judul-aspek" className="text-[20px] font-extrabold">
          {aspek.label}
        </h2>
        <dl className="flex flex-col gap-1.5 text-14 leading-[22px] text-teks">
          <div>
            <dt className="font-bold">Definisi</dt>
            <dd>{aspek.definisi}</dd>
          </div>
          <div>
            <dt className="font-bold">Cakupan</dt>
            {Array.isArray(aspek.cakupan) ? (
              <dd>
                <ul className="list-disc pl-5">
                  {aspek.cakupan.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </dd>
            ) : (
              <dd>{aspek.cakupan}</dd>
            )}
          </div>
        </dl>
        {lainnya && (
          <p className="rounded-isian border border-garis bg-gading px-3 py-2 text-13 text-teks-2">
            <strong className="text-teks">Isi campuran.</strong> Ulasan yang relevan dengan kantor
            pos tetapi tidak masuk 10 aspek lain, jadi angkanya tidak diperingkat bersama 10 aspek.
          </p>
        )}
        <code className="text-12 text-teks-2">{aspek.kode}</code>
      </div>
      <div className="grid flex-[2_1_520px] grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
        <KartuKpi varian="sisip" label="Skor kota" angka={kpi.skor} jenis="skor" tampilArah />
        <KartuKpi
          varian="sisip"
          label="% sebutan negatif"
          angka={{ ...kpi.persen_negatif, perubahan: null }}
          jenis="persen"
          keterangan={`dari ${angka(kpi.jumlah_sebutan)} sebutan`}
        />
        <KartuKpi
          varian="sisip"
          label="Peringkat aspek"
          nilaiTeks={kpi.peringkat === null ? '–' : String(kpi.peringkat)}
          keterangan={
            kpi.peringkat === null ? 'Lainnya tidak diperingkat' : 'dari 10 (1 = paling baik)'
          }
        />
        <KartuKpi
          varian="sisip"
          label="Google vs Web"
          nilaiTeks={`${teksSkor(perSumber.google)} · ${teksSkor(perSumber.web)}`}
          keterangan="skor; Web belum tervalidasi; – = data kurang"
        />
      </div>
    </section>
  );
};

export default KartuAspek;

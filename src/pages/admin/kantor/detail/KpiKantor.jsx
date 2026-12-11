import KartuKpi from '@admin/components/KartuKpi';
import { angka } from '@helpers/format';

const teksPeringkat = (p) => (p.nilai === null ? '–' : `${p.nilai} dari ${p.dari}`);

// 5 kotak KPI detail kantor pos (2; kanvas): rating dan % negatif dengan perubahan, jumlah
// ulasan, peringkat di kecamatan dan kota menurut % negatif (A-26; nilai null = data kurang)
const KpiKantor = ({ kpi }) => (
  <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
    <KartuKpi label="Rating (periode)" angka={kpi.rating_rata} jenis="rating" tampilArah />
    <KartuKpi label="Ulasan (periode)" nilaiTeks={angka(kpi.jumlah_ulasan)} />
    <KartuKpi label="% sebutan negatif" angka={kpi.persen_negatif} jenis="persen" tampilArah />
    <KartuKpi
      label="Peringkat di kecamatan"
      nilaiTeks={teksPeringkat(kpi.peringkat_kecamatan)}
      keterangan="menurut % negatif (1 = terendah)"
    />
    <KartuKpi
      label="Peringkat di kota"
      nilaiTeks={teksPeringkat(kpi.peringkat_kota)}
      keterangan={kpi.peringkat_kota.nilai === null ? 'data kurang' : undefined}
    />
  </div>
);

export default KpiKantor;

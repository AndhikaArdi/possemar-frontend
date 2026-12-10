import KartuKpi from '@admin/components/KartuKpi';
import { angka } from '@helpers/format';

// Lima kartu KPI (fitur_admin_ringkasan.md 2 no. 1). Kartu "% sebutan negatif" adalah tombol
// yang membuka Jelajah Ulasan berfilter sentimen negatif dengan periode yang sama (3).
const KpiRingkasan = ({ kpi, onBukaNegatif }) => {
  const cukup = kpi.kantor_data_cukup;
  const kurang = Math.max(0, cukup.dari_total - cukup.nilai);
  return (
    <section
      aria-label="Angka utama"
      className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4"
    >
      <KartuKpi
        label="Rating rata-rata"
        angka={kpi.rating_rata}
        jenis="rating"
        keterangan={`dari ${angka(kpi.rating_rata.n)} ulasan berbintang`}
      />
      <KartuKpi
        label="Ulasan dalam periode"
        angka={kpi.ulasan_periode}
        jenis="jumlah"
        keterangan="ulasan tampil"
      />
      <KartuKpi
        label="Ulasan baru 30 hari"
        angka={kpi.ulasan_baru_30_hari}
        jenis="jumlah"
        akhiranPerubahan="dari 30 hari sebelumnya"
        keterangan="tidak ikut pilihan periode"
      />
      <button
        type="button"
        onClick={onBukaNegatif}
        className="group flex rounded-kotak text-left [&>div]:flex-1 [&>div]:group-hover:border-sogan"
      >
        <KartuKpi
          label="% sebutan negatif"
          angka={kpi.persen_negatif}
          jenis="persen"
          tampilArah
          keterangan={`dari ${angka(kpi.persen_negatif.n)} sebutan aspek · lihat ulasannya →`}
        />
      </button>
      <KartuKpi
        label="Kantor pos dengan data cukup"
        nilaiTeks={`${angka(cukup.nilai)} / ${angka(cukup.dari_total)}`}
        keterangan={`${angka(kurang)} masih data kurang · minimal 5 ulasan`}
      />
    </section>
  );
};

export default KpiRingkasan;

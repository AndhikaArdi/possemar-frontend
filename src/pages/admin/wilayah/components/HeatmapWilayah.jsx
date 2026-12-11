import Heatmap from '@admin/components/Heatmap';
import ChipPilihan from '@components/ChipPilihan';

// Heatmap kecamatan × aspek (fitur_admin_peta_wilayah.md 2.2): isi sel skor atau % negatif, urut
// menurut nama atau satu kolom (klik judul), klik baris/sel membuka panel kecamatan itu
const HeatmapWilayah = ({
  baris,
  isi,
  urut,
  arah,
  terpilih,
  aspek,
  onIsi,
  onUrut,
  onPilihBaris,
  onPilihSel,
}) => (
  <section
    aria-labelledby="judul-heatmap-wilayah"
    className="flex flex-col gap-3 rounded-kotak border border-garis bg-putih p-5"
  >
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 id="judul-heatmap-wilayah" className="text-17 font-extrabold">
          Heatmap kecamatan × aspek
        </h2>
        <p className="mt-1 text-13 text-teks-2">
          Klik judul kolom untuk mengurutkan · klik nama atau sel untuk membuka panel kecamatan.
        </p>
      </div>
      <div role="group" aria-label="Isi sel heatmap" className="flex flex-wrap gap-1.5">
        <ChipPilihan terpilih={isi === 'skor'} onClick={() => onIsi('skor')}>
          Skor aspek
        </ChipPilihan>
        <ChipPilihan terpilih={isi === 'negatif'} onClick={() => onIsi('negatif')}>
          % sebutan negatif
        </ChipPilihan>
      </div>
    </div>
    <Heatmap
      judul={`Heatmap kecamatan × aspek, isi sel ${isi === 'negatif' ? '% sebutan negatif' : 'skor aspek'}`}
      baris={baris}
      isi={isi}
      urut={{ kunci: urut ?? 'nama', arah }}
      onUrut={onUrut}
      terpilih={terpilih}
      selTerpilih={terpilih ? { id: terpilih, aspek } : null}
      onPilihBaris={onPilihBaris}
      onPilihSel={onPilihSel}
    />
  </section>
);

export default HeatmapWilayah;

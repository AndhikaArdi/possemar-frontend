import GrafikTren from '@admin/components/GrafikTren';
import { desimal } from '@helpers/format';
import { WARNA_DATA } from '@helpers/warnaData';

// "Tren per bulan" (2): % sebutan negatif dan rating, dua panel bersumbu sendiri (kanvas).
// Bulan dengan n < 5 tidak punya titik (garis terputus).
const TrenKantor = ({ tren }) => (
  <section
    aria-labelledby="judul-tren-kantor"
    className="flex flex-col gap-3 rounded-kotak border border-garis bg-putih p-5"
  >
    <h2 id="judul-tren-kantor" className="text-17 font-extrabold">
      Tren per bulan
    </h2>
    <GrafikTren
      judul="% sebutan negatif per bulan"
      titik={tren}
      garis={{ kunci: 'persen_negatif', label: '% sebutan negatif' }}
      tinggi={150}
    />
    <GrafikTren
      judul="Rating per bulan"
      titik={tren}
      garis={{
        kunci: 'rating_rata',
        label: 'Rating',
        format: (v) => desimal(v, 1),
        maks: 5,
        warna: WARNA_DATA.positif,
      }}
      tinggi={130}
    />
  </section>
);

export default TrenKantor;

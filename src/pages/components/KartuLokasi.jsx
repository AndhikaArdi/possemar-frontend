import { Link } from 'react-router';
import { cariKecamatan } from '@data/kecamatan';
import Bintang from './Bintang';
import FotoKantor from './FotoKantor';
import SkorAspek from './SkorAspek';

const KartuLokasi = ({ kantor, className = '' }) => {
  const kecamatan = kantor.kecamatan_id ? cariKecamatan(kantor.kecamatan_id) : null;

  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-kartu border border-garis bg-putih transition-shadow hover:shadow-kartu has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-sogan ${className}`}
    >
      <div className="border-b-3 border-emas">
        <FotoKantor src={kantor.foto_url} className="h-[132px] w-full" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <h3 className="text-16 font-bold">
          <Link
            to={`/kantor-pos/${kantor.id}`}
            className="text-teks no-underline after:absolute after:inset-0 focus-visible:outline-none"
          >
            {kantor.nama}
          </Link>
        </h3>
        <p className="text-13 text-teks-2">
          {kecamatan ? `Kec. ${kecamatan.nama}` : 'Kecamatan belum diketahui'}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          {kantor.skor_aspek && <SkorAspek skor={kantor.skor_aspek.skor} />}
          {kantor.rating_rata === null ? (
            <span className="text-13 text-teks-2">Belum ada rating</span>
          ) : (
            <Bintang nilai={kantor.rating_rata} jumlah={kantor.jumlah_ulasan} ringkas />
          )}
        </div>
      </div>
    </article>
  );
};

export default KartuLokasi;

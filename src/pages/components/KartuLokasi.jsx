import { Link } from 'react-router';
import { cariKecamatan } from '@data/kecamatan';
import Bintang from './Bintang';
import FotoKantor from './FotoKantor';
import SkorAspek from './SkorAspek';

// tersedia=false: kantor pos disembunyikan admin (di Favorit), tanpa tautan dan rating.
// aksi: tombol di bawah kartu, di atas lapisan tautan kartu.
const KartuLokasi = ({ kantor, tersedia = true, aksi = null, className = '' }) => {
  const kecamatan = kantor.kecamatan_id ? cariKecamatan(kantor.kecamatan_id) : null;

  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-kartu border border-garis bg-putih transition-shadow hover:shadow-kartu has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-sogan ${className}`}
    >
      <div className="border-b-3 border-emas">
        <FotoKantor src={tersedia ? kantor.foto_url : null} className="h-[132px] w-full" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <h3 className="text-16 font-bold">
          {tersedia ? (
            <Link
              to={`/kantor-pos/${kantor.id}`}
              className="text-teks no-underline after:absolute after:inset-0 focus-visible:outline-none"
            >
              {kantor.nama}
            </Link>
          ) : (
            kantor.nama
          )}
        </h3>
        <p className="text-13 text-teks-2">
          {kecamatan ? `Kec. ${kecamatan.nama}` : 'Kecamatan belum diketahui'}
        </p>
        {tersedia ? (
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
            {kantor.skor_aspek && <SkorAspek skor={kantor.skor_aspek.skor} />}
            {kantor.rating_rata === null ? (
              <span className="text-13 text-teks-2">Belum ada rating</span>
            ) : (
              <Bintang nilai={kantor.rating_rata} jumlah={kantor.jumlah_ulasan} ringkas />
            )}
          </div>
        ) : (
          <p className="mt-auto text-13 font-semibold text-peringatan-teks">
            Kantor pos ini tidak tersedia lagi.
          </p>
        )}
        {aksi && <div className="relative z-[1] pt-1">{aksi}</div>}
      </div>
    </article>
  );
};

export default KartuLokasi;

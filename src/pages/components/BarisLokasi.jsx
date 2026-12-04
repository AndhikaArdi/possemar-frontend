import { Link } from 'react-router';
import { cariKecamatan } from '@data/kecamatan';
import { angka } from '@helpers/format';
import Bintang from './Bintang';
import FotoKantor from './FotoKantor';
import SkorAspek from './SkorAspek';

// Baris bernomor Halaman Ranking Aspek. Ponsel: rating dan skor turun ke bawah nama
const BarisLokasi = ({ kantor, nomor }) => {
  const kecamatan = kantor.kecamatan_id ? cariKecamatan(kantor.kecamatan_id) : null;
  const lokasi =
    [kantor.alamat, kecamatan && `Kec. ${kecamatan.nama}`].filter(Boolean).join(' · ') ||
    'Kecamatan belum diketahui';
  const skor = kantor.skor_aspek?.skor ?? null;

  return (
    <article className="relative grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1.5 px-4 py-4 hover:bg-gading has-[a:focus-visible]:outline-2 has-[a:focus-visible]:-outline-offset-2 has-[a:focus-visible]:outline-sogan md:grid-cols-[auto_auto_minmax(0,1fr)_120px_200px] md:gap-x-4 md:px-5">
      <span
        aria-hidden="true"
        className={`row-span-2 flex size-8 items-center justify-center self-start rounded-full text-14 font-extrabold text-putih ring-2 ring-emas-muda md:row-span-1 md:size-9 md:self-center ${skor === null ? 'bg-teks-2' : 'bg-gelap'}`}
      >
        {nomor}
      </span>
      <FotoKantor
        src={kantor.foto_url}
        ukuranIkon={28}
        className="row-span-2 h-12 w-16 self-start rounded-isian md:row-span-1 md:h-16 md:w-[84px] md:self-center"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-16 font-bold">
          <Link
            to={`/kantor-pos/${kantor.id}`}
            className="text-teks no-underline after:absolute after:inset-0 focus-visible:outline-none"
          >
            {kantor.nama}
          </Link>
        </h3>
        <p className="text-13 text-teks-2">{lokasi}</p>
      </div>
      <div className="col-start-3 flex flex-wrap items-center gap-x-3 gap-y-1 md:contents">
        <div className="text-14">
          {kantor.rating_rata === null ? (
            <span className="text-13 text-teks-2">Belum ada rating</span>
          ) : (
            <Bintang nilai={kantor.rating_rata} jumlah={kantor.jumlah_ulasan} ringkas />
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end md:gap-1">
          <SkorAspek skor={skor} />
          <span className="text-12 text-teks-2">
            dibahas {angka(kantor.skor_aspek?.jumlah ?? 0)} ulasan
          </span>
        </div>
      </div>
    </article>
  );
};

export default BarisLokasi;

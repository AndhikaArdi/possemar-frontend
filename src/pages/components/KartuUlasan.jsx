import { Link } from 'react-router';
import { urlFoto } from '@helpers/avatar';
import { waktuRelatif } from '@helpers/format';
import Bintang from './Bintang';
import FotoOrang from './FotoOrang';
import Lencana from './Lencana';
import PitaBatik from './PitaBatik';

const LABEL_SUMBER = { web: 'Web', google_maps: 'Google' };

// Versi ringkas: cuplikan 3 baris, seluruh kartu menuju ulasan itu di Detail Lokasi
const KartuUlasan = ({ ulasan, className = '' }) => {
  const { penulis, kantor } = ulasan;

  return (
    <article
      className={`relative flex flex-col gap-3 overflow-hidden rounded-kartu border border-garis bg-putih p-[18px] transition-shadow hover:shadow-kartu has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-sogan ${className}`}
    >
      <PitaBatik className="-mx-[18px] -mt-[18px] -mb-0.5" />
      <div className="flex items-center gap-2.5">
        <FotoOrang
          src={urlFoto(penulis.foto, { kecil: true })}
          nama={penulis.nama}
          id={penulis.foto.indeks_warna}
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-15 leading-snug font-bold">{penulis.nama}</p>
          <p className="text-13 leading-snug text-teks-2 first-letter:uppercase">
            <time dateTime={ulasan.tanggal_ulasan}>{waktuRelatif(ulasan.tanggal_ulasan)}</time>
          </p>
        </div>
        <Lencana bentuk="kotak">{LABEL_SUMBER[ulasan.sumber] ?? ulasan.sumber}</Lencana>
      </div>
      {ulasan.rating !== null && <Bintang nilai={ulasan.rating} />}
      <p className="line-clamp-3 text-15 leading-normal wrap-break-word whitespace-pre-line">
        {ulasan.teks}
      </p>
      <p className="mt-auto text-13">
        <Link
          to={`/kantor-pos/${kantor.id}?ulasan=${ulasan.id}`}
          aria-label={`Lihat ulasan ${penulis.nama} di ${kantor.nama}`}
          className="text-teks-2 no-underline after:absolute after:inset-0 focus-visible:outline-none"
        >
          {kantor.nama}
        </Link>
      </p>
    </article>
  );
};

export default KartuUlasan;

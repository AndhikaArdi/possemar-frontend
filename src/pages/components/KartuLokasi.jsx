import { useState } from 'react';
import { Link } from 'react-router';
import { cariKecamatan } from '@data/kecamatan';
import Bintang from './Bintang';
import SkorAspek from './SkorAspek';

const FotoTempat = ({ src }) => {
  const [gagal, setGagal] = useState(false);

  if (!src || gagal) {
    return (
      <div aria-hidden="true" className="flex h-[132px] items-center justify-center bg-pengganti">
        <svg width="44" height="44" viewBox="0 0 40 40" className="text-teks-2 opacity-50">
          <path
            d="M9 14h22v13H9zM9 14l11 8 11-8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setGagal(true)}
      className="h-[132px] w-full bg-pengganti object-cover"
    />
  );
};

const KartuLokasi = ({ kantor, className = '' }) => {
  const kecamatan = kantor.kecamatan_id ? cariKecamatan(kantor.kecamatan_id) : null;

  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-kartu border border-garis bg-putih transition-shadow hover:shadow-kartu has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-sogan ${className}`}
    >
      <div className="border-b-3 border-emas">
        <FotoTempat key={kantor.foto_url ?? 'tanpa-foto'} src={kantor.foto_url} />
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

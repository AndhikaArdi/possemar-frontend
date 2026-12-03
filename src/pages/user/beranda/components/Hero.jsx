import { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import Ikon from '@components/Ikon';
import PolaKawung from '@components/PolaKawung';
import { cariKecamatan } from '@data/kecamatan';
import { useAmatiHero } from '@hooks/useAmatiHero';

const alamatCari = (params) => {
  const query = new URLSearchParams(params).toString();
  return query ? `/cari?${query}` : '/cari';
};

const Hero = ({ kecamatanId = null }) => {
  const refHero = useAmatiHero();
  const [kata, setKata] = useState('');
  const navigate = useNavigate();
  const idIsian = useId();

  const kecamatan = kecamatanId ? cariKecamatan(kecamatanId) : null;
  const tombolCepat = [
    { label: 'Antrean tercepat', ke: alamatCari({ aspek: 'waktu_tunggu_antrean' }) },
    { label: 'Pelayanan terbaik', ke: alamatCari({ aspek: 'pelayanan_petugas_staf' }) },
    ...(kecamatan
      ? [{ label: `Kec. ${kecamatan.nama}`, ke: alamatCari({ kecamatan: kecamatan.id }) }]
      : []),
  ];

  // SEMENTARA: tombol Filter juga langsung membuka halaman pencarian sampai panel filter dibuat
  const cari = (e) => {
    e.preventDefault();
    const q = kata.trim();
    navigate(alamatCari(q ? { q } : {}));
  };

  return (
    <section
      ref={refHero}
      aria-labelledby="hero-judul"
      className="latar-hero-tengah relative flex flex-col items-center gap-5 overflow-hidden rounded-hero px-5 py-12 text-center text-putih shadow-bingkai-emas md:px-8 md:py-[76px]"
    >
      <PolaKawung />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-3.5 border-t-2 border-emas opacity-80"
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-3.5 border-t-2 border-emas opacity-80"
      />

      <p className="relative text-12 font-bold tracking-[0.1em] text-emas-muda uppercase md:text-14">
        Kantor pos se-Kota Semarang
      </p>
      <h1
        id="hero-judul"
        className="relative max-w-[780px] font-judul text-28 font-extrabold sm:text-34 md:text-46 md:leading-[1.15]"
      >
        Cari kantor pos terbaik menurut ulasan nyata
      </h1>
      <p className="relative max-w-[620px] text-15 text-teks-terang md:text-17">
        Rating, ulasan, dan skor tiap aspek layanan dari Google Maps dan pengguna PosSemar.
      </p>

      <form
        role="search"
        aria-label="Cari kantor pos"
        onSubmit={cari}
        className="relative mt-3 flex w-full max-w-[720px] flex-wrap gap-2 rounded-[28px] bg-putih p-2 ring-3 ring-emas/45 sm:flex-nowrap sm:rounded-full"
      >
        <div className="flex min-w-0 flex-[1_1_240px] items-center">
          <span aria-hidden="true" className="flex items-center pl-3 text-teks-2">
            <Ikon nama="cari" ukuran={20} />
          </span>
          <label htmlFor={idIsian} className="sr-only">
            Cari kantor pos
          </label>
          <input
            id={idIsian}
            type="search"
            value={kata}
            onChange={(e) => setKata(e.target.value)}
            placeholder="Nama kantor pos, jalan, atau kecamatan"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent px-2 py-3 text-16 text-teks outline-hidden placeholder:text-teks-2"
          />
        </div>
        <div className="flex flex-1 gap-2 sm:flex-none">
          <button
            type="button"
            onClick={cari}
            aria-label="Buka filter"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full border border-garis bg-putih px-4 text-15 font-semibold text-teks hover:bg-gading sm:flex-none"
          >
            <Ikon nama="filter" />
            Filter
          </button>
          <button
            type="submit"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-sogan px-6 text-15 font-bold text-putih hover:bg-sogan-tua sm:flex-none"
          >
            Cari
          </button>
        </div>
      </form>

      <ul aria-label="Pencarian cepat" className="relative flex flex-wrap justify-center gap-2">
        {tombolCepat.map((t) => (
          <li key={t.ke}>
            <Link
              to={t.ke}
              className="inline-flex min-h-11 items-center rounded-full border border-garis-hero px-3.5 text-14 text-teks-hero no-underline hover:border-emas hover:text-putih"
            >
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Hero;

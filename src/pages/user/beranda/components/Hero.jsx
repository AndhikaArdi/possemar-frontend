import { Link, useNavigate } from 'react-router';
import KolomCari from '@components/KolomCari';
import PolaKawung from '@components/PolaKawung';
import { cariKecamatan } from '@data/kecamatan';
import { FILTER_KOSONG, alamatCari } from '@helpers/filterPencarian';
import { useAmatiHero } from '@hooks/useAmatiHero';
import { useSesiUserStore } from '@stores/sesiUser';

const cepat = (ubahan) => alamatCari({ ...FILTER_KOSONG, ...ubahan });

const Hero = ({ kecamatanId = null }) => {
  const refHero = useAmatiHero();
  const navigate = useNavigate();
  const login = useSesiUserStore((s) => s.status === 'login');
  const adaLokasi = useSesiUserStore((s) => Boolean(s.pengguna?.lokasi_tersimpan));

  const kecamatan = kecamatanId ? cariKecamatan(kecamatanId) : null;
  const tombolCepat = [
    { label: 'Antrean tercepat', ke: cepat({ aspek: 'waktu_tunggu_antrean' }) },
    { label: 'Pelayanan terbaik', ke: cepat({ aspek: 'pelayanan_petugas_staf' }) },
    ...(kecamatan
      ? [{ label: `Kec. ${kecamatan.nama}`, ke: cepat({ kecamatan: kecamatan.id }) }]
      : []),
  ];

  return (
    <section
      ref={refHero}
      aria-labelledby="hero-judul"
      className="latar-hero-tengah relative flex flex-col items-center gap-5 rounded-hero px-5 py-12 text-center text-putih shadow-bingkai-emas md:px-8 md:py-[76px]"
    >
      {/* Hiasan dipotong di wadahnya sendiri, agar daftar saran boleh keluar dari Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-hero"
      >
        <PolaKawung />
        <span className="absolute inset-x-0 top-3.5 border-t-2 border-emas opacity-80" />
        <span className="absolute inset-x-0 bottom-3.5 border-t-2 border-emas opacity-80" />
      </div>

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

      <KolomCari
        varian="hero"
        onCari={(alamat) => navigate(alamat)}
        onBukaKantor={(id) => navigate(`/kantor-pos/${id}`)}
        login={login}
        adaLokasi={adaLokasi}
        className="relative mt-3 w-full max-w-[720px]"
      />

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

import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import JudulBagian from '@components/JudulBagian';
import PolaKawung from '@components/PolaKawung';
import { AKSARA_POSSEMAR } from '@data/aksaraJawa';
import { KANAL_KONTAK } from '@data/kanal';
import KartuKanal from './components/KartuKanal';
import TopikPopuler from './components/TopikPopuler';

// Hubungi Kami: terbuka untuk semua. Tidak ada form; laporan lewat halaman Laporan & Saran.
const HubungiKami = () => {
  const { hash } = useLocation();

  // Tautan "Popular Topics di Hubungi Kami" (#topik-populer) langsung menggulir ke bagiannya
  useEffect(() => {
    if (hash.length > 1) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  return (
    <div className="mx-auto flex max-w-form flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
      <header className="latar-hero relative overflow-hidden rounded-[22px] px-6 py-8 text-putih shadow-bingkai-emas sm:px-8 sm:py-9">
        <PolaKawung opasitas={0.14} titikTengah={false} />
        <div className="relative">
          <p lang="jv" className="font-jawa text-18 text-emas-muda">
            {AKSARA_POSSEMAR}
          </p>
          <h1 className="mt-1 font-judul text-34 font-extrabold sm:text-[40px]">Hubungi Kami</h1>
          <p className="mt-2 max-w-[520px] text-16 text-teks-terang">
            Punya pertanyaan? Cek topik populer di bawah, atau hubungi kami lewat salah satu kanal.
          </p>
        </div>
      </header>

      <section
        id="topik-populer"
        aria-labelledby="judul-topik"
        className="flex scroll-mt-24 flex-col gap-3.5"
      >
        <JudulBagian id="judul-topik" judul="Popular Topics" />
        <TopikPopuler />
      </section>

      <section aria-labelledby="judul-kanal" className="flex flex-col gap-3.5">
        <JudulBagian
          id="judul-kanal"
          judul="Kontak dan media sosial"
          subjudul="Nama akun, email, dan nomor di bawah adalah contoh."
        />
        <ul className="grid gap-3.5 md:grid-cols-2">
          {KANAL_KONTAK.map((k) => (
            <KartuKanal key={k.kunci} kanal={k} />
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="judul-ajakan"
        className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] bg-gelap px-6 py-6 text-teks-hero sm:px-7"
      >
        <div>
          <h2 id="judul-ajakan" className="text-18 font-extrabold text-putih">
            Ingin melaporkan masalah atau memberi saran?
          </h2>
          <p className="text-14 text-teks-terang">
            Kirim lewat form Laporan &amp; Saran (perlu masuk).
          </p>
        </div>
        <Link
          to="/laporan-saran"
          className="inline-flex min-h-11 items-center rounded-full bg-emas-muda px-[22px] text-15 font-extrabold text-gelap no-underline hover:bg-emas"
        >
          Buka Laporan &amp; Saran
        </Link>
      </section>
    </div>
  );
};

export default HubungiKami;

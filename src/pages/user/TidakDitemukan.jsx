import { Link } from 'react-router';

const IkonAmplop = () => (
  <svg aria-hidden="true" width="96" height="72" viewBox="0 0 96 72">
    <rect
      x="4"
      y="8"
      width="88"
      height="58"
      rx="8"
      className="fill-terpilih stroke-gelap"
      strokeWidth="3"
    />
    <path
      d="M6 12l42 30 42-30"
      className="fill-none stroke-gelap"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <circle cx="76" cy="20" r="12" className="fill-badge" />
    <path d="M76 13v8M76 25v1" className="stroke-putih" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const TidakDitemukan = () => (
  <div className="flex flex-1 items-center justify-center px-6 py-16">
    <div className="w-full max-w-[560px] overflow-hidden rounded-hero border border-garis bg-putih text-center shadow-kartu">
      {/* Strip emas putus-putus; diganti komponen StripEmas di Langkah 3.4 */}
      <div
        aria-hidden="true"
        className="h-[7px]"
        style={{
          background:
            'repeating-linear-gradient(90deg, var(--color-emas) 0 18px, transparent 18px 26px)',
        }}
      />
      <div className="flex flex-col items-center gap-3.5 px-10 pt-10 pb-11">
        <IkonAmplop />
        <p className="font-judul text-56 leading-none font-extrabold text-gelap">404</p>
        <h1 className="text-26 font-extrabold">Halaman tidak ditemukan</h1>
        <p className="text-16 text-teks-2">Halaman yang Anda cari belum tersedia atau tidak ada.</p>
        <Link
          to="/"
          className="mt-2.5 inline-flex min-h-12 items-center rounded-full bg-sogan px-6 font-bold text-putih no-underline hover:bg-sogan-tua"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  </div>
);

export default TidakDitemukan;

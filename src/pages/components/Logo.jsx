const UKURAN = {
  kecil: { ikon: 32, teks: 'text-18' }, // navbar ponsel (fitur_navbar.md 4)
  sidebar: { ikon: 34, teks: 'text-19' }, // sidebar admin (artboard Ringkasan)
  navbar: { ikon: 40, teks: 'text-22' },
  footer: { ikon: 40, teks: 'text-26' },
  besar: { ikon: 56, teks: 'text-40' },
};

export const IkonPosSemar = ({ ukuran = 40, garisEmas = ukuran >= 40, latar = 'fill-gelap' }) => (
  <svg aria-hidden="true" width={ukuran} height={ukuran} viewBox="0 0 40 40" className="shrink-0">
    <rect width="40" height="40" rx="10" className={latar} />
    {garisEmas && (
      <rect
        x="3.5"
        y="3.5"
        width="33"
        height="33"
        rx="7.5"
        className="fill-none stroke-emas"
        strokeWidth="1.2"
        strokeDasharray="2 2"
      />
    )}
    <path
      d="M9 14h22v13H9z"
      className="fill-none stroke-emas-muda"
      strokeWidth={garisEmas ? 2 : 2.6}
      strokeLinejoin="round"
    />
    <path
      d="M9 14l11 8 11-8"
      className="fill-none stroke-emas-muda"
      strokeWidth={garisEmas ? 2 : 2.6}
      strokeLinejoin="round"
    />
  </svg>
);

const Logo = ({ varian = 'terang', ukuran = 'navbar', ikon = true }) => {
  const u = UKURAN[ukuran];
  const gelap = varian === 'gelap';
  return (
    <span className="inline-flex items-center gap-2.5">
      {ikon && <IkonPosSemar ukuran={u.ikon} />}
      <span
        className={`font-judul leading-none font-extrabold ${u.teks} ${gelap ? 'text-putih' : 'text-gelap'}`}
      >
        Pos<span className={gelap ? 'text-emas-muda' : 'text-oker'}>Semar</span>
      </span>
    </span>
  );
};

export default Logo;

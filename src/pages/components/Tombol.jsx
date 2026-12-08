import { Link } from 'react-router';

const DASAR =
  'inline-flex items-center justify-center gap-2 rounded-full font-bold no-underline ' +
  'transition-colors disabled:cursor-not-allowed disabled:opacity-50 ' +
  'aria-disabled:pointer-events-none aria-disabled:opacity-50 admin:rounded-tombol';

const UKURAN = {
  kecil: 'min-h-9 px-3 text-13',
  sedang: 'min-h-10 px-3.5 text-14',
  normal: 'min-h-11 px-5 text-15 admin:min-h-[42px] admin:px-4 admin:text-14',
  besar: 'min-h-12 px-6 text-16 admin:min-h-11 admin:px-5 admin:text-14',
};

const VARIAN = {
  primer: 'bg-sogan text-putih hover:bg-sogan-tua',
  sekunder:
    'border border-garis-tombol bg-putih text-teks hover:bg-gading admin:border-garis-isian',
  bahaya: 'bg-bahaya text-putih hover:bg-peringatan-teks',
  garisBahaya: 'border border-bahaya-garis bg-putih text-bahaya hover:bg-peringatan',
  teks: 'bg-transparent px-1 text-sogan underline-offset-2 hover:text-sogan-tua hover:underline',
};

const Putar = () => (
  <span
    aria-hidden="true"
    className="size-4 animate-putar rounded-full border-2 border-current border-t-transparent"
  />
);

const Tombol = ({
  varian = 'primer',
  ukuran = 'normal',
  memproses = false,
  lebarPenuh = false,
  ke,
  href,
  type = 'button',
  disabled = false,
  className = '',
  children,
  ...sisa
}) => {
  const kelas = [DASAR, UKURAN[ukuran], VARIAN[varian], lebarPenuh ? 'w-full' : '', className]
    .filter(Boolean)
    .join(' ');

  if (ke) {
    return (
      <Link to={ke} className={kelas} {...sisa}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={kelas} {...sisa}>
        {children}
      </a>
    );
  }
  return (
    <button
      type={type}
      disabled={disabled || memproses}
      aria-busy={memproses || undefined}
      className={kelas}
      {...sisa}
    >
      {memproses && <Putar />}
      {children}
    </button>
  );
};

export default Tombol;

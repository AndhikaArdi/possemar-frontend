import { siInstagram, siTiktok, siWhatsapp, siX, siYoutube } from 'simple-icons';

const IKON = {
  instagram: siInstagram,
  whatsapp: siWhatsapp,
  x: siX,
  youtube: siYoutube,
  tiktok: siTiktok,
};

const IkonSosmed = ({ kunci, kode, ukuran = 18 }) => {
  const ikon = IKON[kunci];
  if (!ikon) {
    return (
      <span aria-hidden="true" className="text-12 font-extrabold">
        {kode}
      </span>
    );
  }
  return (
    <svg
      aria-hidden="true"
      width={ukuran}
      height={ukuran}
      viewBox="0 0 24 24"
      fill="currentColor"
      className="shrink-0"
    >
      <path d={ikon.path} />
    </svg>
  );
};

export default IkonSosmed;

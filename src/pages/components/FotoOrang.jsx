import { useState } from 'react';
import { indeksWarnaAvatar, inisial } from '@helpers/avatar';

const WARNA = [
  'bg-avatar-1',
  'bg-avatar-2',
  'bg-avatar-3',
  'bg-avatar-4',
  'bg-avatar-5',
  'bg-avatar-6',
];

const FotoOrang = ({ src, nama, id, ukuran = 40, label }) => {
  const [gagal, setGagal] = useState([]);
  const daftar = (Array.isArray(src) ? src : [src]).filter(Boolean);
  const url = daftar.find((u) => !gagal.includes(u));
  const gaya = { width: ukuran, height: ukuran, fontSize: Math.round(ukuran * 0.35) };

  if (url) {
    return (
      <img
        src={url}
        alt={label ?? ''}
        width={ukuran}
        height={ukuran}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setGagal((g) => [...g, url])}
        className="shrink-0 rounded-full bg-pengganti object-cover"
        style={gaya}
      />
    );
  }

  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold text-gelap ${WARNA[indeksWarnaAvatar(id)]}`}
      style={gaya}
    >
      {inisial(nama)}
    </span>
  );
};

export default FotoOrang;

import { useState } from 'react';

const IsiFoto = ({ src, className, ukuranIkon }) => {
  const [gagal, setGagal] = useState(false);

  if (!src || gagal) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center bg-pengganti ${className}`}
      >
        <svg
          width={ukuranIkon}
          height={ukuranIkon}
          viewBox="0 0 40 40"
          className="text-teks-2 opacity-50"
        >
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
      className={`bg-pengganti object-cover ${className}`}
    />
  );
};

// Foto tempat dari Google; kosong atau gagal dimuat → gambar bawaan
const FotoKantor = ({ src, className = '', ukuranIkon = 44 }) => (
  <IsiFoto key={src ?? 'tanpa-foto'} src={src} className={className} ukuranIkon={ukuranIkon} />
);

export default FotoKantor;

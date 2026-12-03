import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import Ikon from '@components/Ikon';

const KolomCariNavbar = ({ onSelesai, otomatisFokus = false, className = '' }) => {
  const [kata, setKata] = useState('');
  const navigate = useNavigate();
  const id = useId();

  const cari = (e) => {
    e?.preventDefault();
    const q = kata.trim();
    navigate(q ? `/cari?q=${encodeURIComponent(q)}` : '/cari');
    onSelesai?.();
  };

  return (
    <form
      role="search"
      onSubmit={cari}
      className={`flex h-[46px] items-center gap-2 rounded-full border border-garis-isian bg-putih pr-1.5 pl-3.5 focus-within:border-sogan focus-within:ring-1 focus-within:ring-sogan ${className}`}
    >
      <label htmlFor={id} className="sr-only">
        Cari kantor pos
      </label>
      <Ikon nama="cari" className="text-teks-2" />
      <input
        id={id}
        type="search"
        value={kata}
        onChange={(e) => setKata(e.target.value)}
        placeholder="Cari kantor pos"
        autoComplete="off"
        data-fokus-awal={otomatisFokus ? '' : undefined}
        className="min-w-0 flex-1 bg-transparent text-15 outline-hidden placeholder:text-teks-2"
      />
      <button
        type="button"
        onClick={cari}
        aria-label="Buka filter"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-garis-pemisah text-teks hover:bg-kerangka"
      >
        <Ikon nama="filter" ukuran={16} />
      </button>
    </form>
  );
};

export default KolomCariNavbar;

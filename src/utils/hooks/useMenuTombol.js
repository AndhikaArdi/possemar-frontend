import { useEffect, useId, useRef, useState } from 'react';

const daftarItem = (menu) => [...(menu?.querySelectorAll('[role="menuitem"]') ?? [])];

export const useMenuTombol = () => {
  const [terbuka, setTerbuka] = useState(false);
  const refWadah = useRef(null);
  const refTombol = useRef(null);
  const refMenu = useRef(null);
  const refAwal = useRef('pertama');
  const idMenu = useId();

  useEffect(() => {
    if (!terbuka) return undefined;
    const item = daftarItem(refMenu.current);
    (refAwal.current === 'terakhir' ? item.at(-1) : item[0])?.focus();
    const klikLuar = (e) => {
      if (!refWadah.current?.contains(e.target)) setTerbuka(false);
    };
    document.addEventListener('mousedown', klikLuar);
    return () => document.removeEventListener('mousedown', klikLuar);
  }, [terbuka]);

  const buka = (awal) => {
    refAwal.current = awal;
    setTerbuka(true);
  };

  const tutup = (kembalikanFokus = false) => {
    setTerbuka(false);
    if (kembalikanFokus) refTombol.current?.focus();
  };

  const tombolTombol = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      buka(e.key === 'ArrowUp' ? 'terakhir' : 'pertama');
    }
  };

  const tombolMenu = (e) => {
    const item = daftarItem(e.currentTarget);
    const i = item.indexOf(document.activeElement);
    const pindah = (j) => {
      e.preventDefault();
      item[(j + item.length) % item.length]?.focus();
    };
    if (e.key === 'ArrowDown') pindah(i + 1);
    else if (e.key === 'ArrowUp') pindah(i - 1);
    else if (e.key === 'Home') pindah(0);
    else if (e.key === 'End') pindah(item.length - 1);
    else if (e.key === 'Escape') {
      // stopPropagation: Esc menutup menu ini saja, bukan panel/Modal yang membungkusnya
      e.preventDefault();
      e.stopPropagation();
      tutup(true);
    } else if (e.key === 'Tab') setTerbuka(false);
  };

  return {
    terbuka,
    tutup,
    refWadah,
    propsTombol: {
      ref: refTombol,
      type: 'button',
      'aria-haspopup': 'menu',
      'aria-expanded': terbuka,
      'aria-controls': terbuka ? idMenu : undefined,
      onClick: () => (terbuka ? tutup() : buka('pertama')),
      onKeyDown: tombolTombol,
    },
    propsMenu: { ref: refMenu, id: idMenu, role: 'menu', onKeyDown: tombolMenu },
  };
};

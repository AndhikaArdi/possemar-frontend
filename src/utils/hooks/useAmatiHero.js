import { useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router';

// Navbar keadaan 1 -> 2 (fitur_navbar.md 3): kolom cari muncul saat Hero tidak terlihat lagi.
// Dipasang pada elemen Hero: `const refHero = useAmatiHero(); <section ref={refHero}>`.
// Hasil dikirim ke LayoutUser lewat konteks Outlet; null = belum diketahui (dianggap terlihat).
// rootMargin -72px: bagian Hero yang tertutup navbar (tinggi 72 px) dianggap tidak terlihat.
export const useAmatiHero = () => {
  const ref = useRef(null);
  const setHeroTerlihat = useOutletContext()?.setHeroTerlihat;

  useEffect(() => {
    const hero = ref.current;
    if (!hero || !setHeroTerlihat) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      // Peramban sangat lama: kolom cari langsung tampil agar pencarian tetap bisa dipakai
      setHeroTerlihat(false);
      return () => setHeroTerlihat(null);
    }
    const pengamat = new IntersectionObserver(([entri]) => setHeroTerlihat(entri.isIntersecting), {
      rootMargin: '-72px 0px 0px 0px',
    });
    pengamat.observe(hero);
    return () => {
      pengamat.disconnect();
      setHeroTerlihat(null);
    };
  }, [setHeroTerlihat]);

  return ref;
};

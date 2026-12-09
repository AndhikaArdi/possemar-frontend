import { useEffect, useState } from 'react';

// true sejak elemen hampir masuk layar (400 px sebelum terlihat), atau langsung bila `langsung`.
// Peramban tanpa IntersectionObserver: langsung true.
export const useHampirTerlihat = (ref, langsung = false) => {
  const [terlihat, setTerlihat] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    if (terlihat || !ref.current) return undefined;
    const pengamat = new IntersectionObserver(
      ([entri]) => {
        if (entri.isIntersecting) setTerlihat(true);
      },
      { rootMargin: '400px 0px' },
    );
    pengamat.observe(ref.current);
    return () => pengamat.disconnect();
  }, [ref, terlihat]);

  return terlihat || langsung;
};

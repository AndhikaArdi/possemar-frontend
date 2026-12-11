import { useEffect, useState } from 'react';

// Waktu sekarang (ms) yang diperbarui tiap `jeda` ms selama `aktif`; untuk "lama berjalan"
export const useSekarang = (jeda = 1000, aktif = true) => {
  const [sekarang, setSekarang] = useState(() => Date.now());
  useEffect(() => {
    if (!aktif) return undefined;
    const id = setInterval(() => setSekarang(Date.now()), jeda);
    return () => clearInterval(id);
  }, [jeda, aktif]);
  return sekarang;
};

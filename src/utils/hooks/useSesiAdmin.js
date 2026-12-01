import { useSyncExternalStore } from 'react';
import { ADMIN_CONTOH, JUMLAH_ANTREAN_CONTOH } from '@apis/mock/dataContoh';
import { PERAN } from '@data/menuAdmin';

const KUNCI = 'possemar-peran-contoh';
const pendengar = new Set();

const bacaPeran = () => {
  if (!import.meta.env.DEV) return null;
  try {
    const nilai = window.sessionStorage.getItem(KUNCI) ?? 'superuser';
    return PERAN.includes(nilai) ? nilai : null; // 'keluar' -> null
  } catch {
    return 'superuser';
  }
};

// peran: 'superuser' | 'admin' | 'pemantau' | null (keluar)
export const aturPeranContoh = (peran) => {
  try {
    window.sessionStorage.setItem(KUNCI, peran ?? 'keluar');
  } catch {
    // sessionStorage dimatikan peramban: peran contoh cukup tidak tersimpan
  }
  pendengar.forEach((p) => p());
};

const langganan = (p) => {
  pendengar.add(p);
  return () => pendengar.delete(p);
};

// Ternary di tingkat modul: di hasil build menjadi null/0, jadi data contoh ikut terbuang
const ADMIN_DEV = import.meta.env.DEV ? ADMIN_CONTOH : null;
const ANTREAN_DEV = import.meta.env.DEV ? JUMLAH_ANTREAN_CONTOH : 0;

export const useSesiAdmin = () => {
  const peran = useSyncExternalStore(langganan, bacaPeran, () => null);
  const keluar = () => aturPeranContoh(null);
  if (!peran || !ADMIN_DEV) return { status: 'tamu', admin: null, jumlahAntrean: 0, keluar };
  return {
    status: 'login',
    admin: { ...ADMIN_DEV, peran },
    jumlahAntrean: peran === 'pemantau' ? 0 : ANTREAN_DEV,
    keluar,
  };
};

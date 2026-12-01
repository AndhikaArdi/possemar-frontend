import { useSyncExternalStore } from 'react';
import { JUMLAH_PESAN_BELUM_DIBACA_CONTOH, PENGGUNA_CONTOH } from '@apis/mock/dataContoh';

const KUNCI = 'possemar-sesi-contoh';
const pendengar = new Set();

const bacaContoh = () => {
  if (!import.meta.env.DEV) return false;
  try {
    return window.sessionStorage.getItem(KUNCI) === 'login';
  } catch {
    return false;
  }
};

export const aturSesiContoh = (login) => {
  try {
    if (login) window.sessionStorage.setItem(KUNCI, 'login');
    else window.sessionStorage.removeItem(KUNCI);
  } catch {
    // sessionStorage bisa dimatikan peramban; sesi contoh cukup tidak tersimpan
  }
  pendengar.forEach((p) => p());
};

const langganan = (p) => {
  pendengar.add(p);
  return () => pendengar.delete(p);
};

const SESI_TAMU = Object.freeze({ status: 'tamu', pengguna: null, jumlahPesanBelumDibaca: 0 });
const SESI_CONTOH = import.meta.env.DEV
  ? Object.freeze({
      status: 'login',
      pengguna: PENGGUNA_CONTOH,
      jumlahPesanBelumDibaca: JUMLAH_PESAN_BELUM_DIBACA_CONTOH,
    })
  : null;

export const useSesi = () => {
  const login = useSyncExternalStore(langganan, bacaContoh, () => false);
  return {
    ...(login ? SESI_CONTOH : SESI_TAMU),
    keluar: () => aturSesiContoh(false),
  };
};

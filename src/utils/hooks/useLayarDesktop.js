import { useSyncExternalStore } from 'react';
import { LEBAR_DESKTOP, layarDesktop } from '@helpers/layar';

const langganan = (ubah) => {
  const media = window.matchMedia?.(`(min-width: ${LEBAR_DESKTOP}px)`);
  media?.addEventListener?.('change', ubah);
  return () => media?.removeEventListener?.('change', ubah);
};

// true bila lebar layar >= 1024 px; ikut berubah saat jendela diubah ukurannya
export const useLayarDesktop = () => useSyncExternalStore(langganan, layarDesktop, () => true);

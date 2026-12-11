import { useCallback, useSyncExternalStore } from 'react';
import { layarMinimal } from '@helpers/layar';

// true bila lebar layar >= `lebar` px; ikut berubah saat jendela diubah ukurannya
export const useLayarMinimal = (lebar) => {
  const langganan = useCallback(
    (ubah) => {
      const media = window.matchMedia?.(`(min-width: ${lebar}px)`);
      media?.addEventListener?.('change', ubah);
      return () => media?.removeEventListener?.('change', ubah);
    },
    [lebar],
  );
  return useSyncExternalStore(
    langganan,
    () => layarMinimal(lebar),
    () => true,
  );
};

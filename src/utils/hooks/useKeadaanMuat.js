import { useEffect, useState } from 'react';
import { JEDA_PESAN_DISIAPKAN_MS } from '@apis/queryClient';

export const tentukanKeadaan = ({ data, status, menunggu, lambat, kosong }) => {
  if (data !== undefined) return kosong?.(data) ? 'kosong' : 'siap';
  if (menunggu) return lambat ? 'disiapkan' : 'memuat';
  return status === 'error' ? 'galat' : 'memuat';
};

export const useKeadaanMuat = (query, { kosong } = {}) => {
  const menunggu = query.data === undefined && query.fetchStatus === 'fetching';
  const [lambat, setLambat] = useState(false);

  const [menungguSebelumnya, setMenungguSebelumnya] = useState(menunggu);
  if (menunggu !== menungguSebelumnya) {
    setMenungguSebelumnya(menunggu);
    setLambat(false);
  }

  useEffect(() => {
    if (!menunggu) return undefined;
    const pewaktu = setTimeout(() => setLambat(true), JEDA_PESAN_DISIAPKAN_MS);
    return () => clearTimeout(pewaktu);
  }, [menunggu]);

  return tentukanKeadaan({ data: query.data, status: query.status, menunggu, lambat, kosong });
};

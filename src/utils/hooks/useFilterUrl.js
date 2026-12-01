import { useSearchParams } from 'react-router';
import { FILTER_BAWAAN, PERIODE, SUMBER } from '@data/periode';

const sah = (daftar, nilai, bawaan) => (daftar.some((d) => d.nilai === nilai) ? nilai : bawaan);

export const bacaFilter = (params) => ({
  periode: sah(PERIODE, params.get('periode'), FILTER_BAWAAN.periode),
  sumber: sah(SUMBER, params.get('sumber'), FILTER_BAWAAN.sumber),
});

export const queryFilter = (params) => {
  const f = bacaFilter(params);
  const hasil = new URLSearchParams();
  for (const kunci of ['periode', 'sumber']) {
    if (f[kunci] !== FILTER_BAWAAN[kunci]) hasil.set(kunci, f[kunci]);
  }
  const teks = hasil.toString();
  return teks ? `?${teks}` : '';
};

export const useFilterUrl = () => {
  const [params, setParams] = useSearchParams();

  const atur = (ubahan) =>
    setParams(
      (lama) => {
        const baru = new URLSearchParams(lama);
        for (const [kunci, nilai] of Object.entries(ubahan)) {
          if (nilai === FILTER_BAWAAN[kunci]) baru.delete(kunci);
          else baru.set(kunci, nilai);
        }
        return baru;
      },
      { replace: true },
    );

  return { ...bacaFilter(params), atur };
};

import { useId, useState } from 'react';
import Ikon from '@components/Ikon';
import { TOPIK_POPULER } from '@data/topikPopuler';

// Accordion: beberapa topik boleh terbuka bersamaan; topik pertama terbuka saat halaman dibuka
const TopikPopuler = () => {
  const [terbuka, setTerbuka] = useState(() => new Set([TOPIK_POPULER[0].kunci]));
  const idDasar = useId();

  const alih = (kunci) =>
    setTerbuka((s) => {
      const baru = new Set(s);
      if (baru.has(kunci)) baru.delete(kunci);
      else baru.add(kunci);
      return baru;
    });

  return (
    <div className="overflow-hidden rounded-kartu border border-garis bg-putih">
      {TOPIK_POPULER.map((t) => {
        const buka = terbuka.has(t.kunci);
        const idJawab = `${idDasar}-${t.kunci}`;
        return (
          <div
            key={t.kunci}
            className={`border-b border-garis-pemisah last:border-b-0 ${buka ? 'bg-gading' : ''}`}
          >
            <h3>
              <button
                type="button"
                aria-expanded={buka}
                aria-controls={idJawab}
                onClick={() => alih(t.kunci)}
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-16 font-bold hover:bg-gading focus-visible:-outline-offset-2"
              >
                <span>{t.tanya}</span>
                <Ikon
                  nama="panah"
                  ukuran={20}
                  tebal={2.2}
                  className={`text-sogan transition-transform ${buka ? 'rotate-180' : ''}`}
                />
              </button>
            </h3>
            <p
              id={idJawab}
              hidden={!buka}
              className="px-5 pb-[18px] text-15 leading-relaxed text-teks-isi"
            >
              {t.jawab}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default TopikPopuler;

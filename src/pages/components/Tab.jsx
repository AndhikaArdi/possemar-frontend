import { useId, useRef } from 'react';

const GAYA = {
  segmen: {
    daftar: 'grid auto-cols-fr grid-flow-col rounded-full bg-garis-pemisah p-1',
    tab: 'h-11 rounded-full px-4 text-14 font-bold',
    aktif: 'bg-putih text-teks shadow-kartu-masuk',
    pasif: 'text-teks-2 hover:text-teks',
  },
  pil: {
    daftar: 'flex flex-wrap gap-1.5',
    tab: 'h-10 rounded-full border px-3.5 text-14 font-semibold',
    aktif: 'border-gelap bg-gelap text-putih',
    pasif: 'border-garis-isian bg-putih text-teks hover:bg-gading',
  },
  garis: {
    daftar: 'flex gap-6 border-b border-garis',
    tab: '-mb-px h-11 border-b-[3px] px-1 text-14 font-bold',
    aktif: 'border-sogan text-teks',
    pasif: 'border-transparent text-teks-2 hover:text-teks',
  },
};

// ujung: elemen di ujung kanan baris tab (mis. tombol aksi), di luar tablist
const Tab = ({ daftar, aktif, onGanti, label, gaya = 'segmen', ujung = null, children }) => {
  const idDasar = useId();
  const refTab = useRef({});
  const g = GAYA[gaya];
  const idTab = (nilai) => `${idDasar}-tab-${nilai}`;
  const idPanel = `${idDasar}-panel`;

  const pindahKe = (indeks) => {
    const tujuan = daftar[(indeks + daftar.length) % daftar.length];
    onGanti(tujuan.nilai);
    refTab.current[tujuan.nilai]?.focus();
  };

  const tanganiTombol = (e, indeks) => {
    const arah = { ArrowRight: indeks + 1, ArrowLeft: indeks - 1, Home: 0, End: daftar.length - 1 };
    if (!(e.key in arah)) return;
    e.preventDefault();
    pindahKe(arah[e.key]);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className={ujung ? 'flex flex-wrap items-center justify-between gap-2' : 'contents'}>
        <div role="tablist" aria-label={label} className={g.daftar}>
          {daftar.map((t, indeks) => {
            const dipilih = t.nilai === aktif;
            return (
              <button
                key={t.nilai}
                ref={(el) => {
                  refTab.current[t.nilai] = el;
                }}
                type="button"
                role="tab"
                id={idTab(t.nilai)}
                aria-selected={dipilih}
                aria-controls={idPanel}
                tabIndex={dipilih ? 0 : -1}
                onClick={() => onGanti(t.nilai)}
                onKeyDown={(e) => tanganiTombol(e, indeks)}
                className={`${g.tab} ${dipilih ? g.aktif : g.pasif}`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        {ujung}
      </div>
      <div role="tabpanel" id={idPanel} aria-labelledby={idTab(aktif)} tabIndex={0}>
        {children}
      </div>
    </div>
  );
};

export default Tab;

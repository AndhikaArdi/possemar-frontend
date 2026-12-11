import { useEffect, useId, useRef } from 'react';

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

// Jarak antara baris tab dan isinya; `lega` juga memberi ruang atas-bawah pada baris tab
const JARAK = {
  normal: { wadah: 'gap-4', daftar: '' },
  lega: { wadah: 'gap-6', daftar: 'pt-1' },
};

// ujung: elemen di ujung kanan baris tab (mis. tombol aksi), di luar tablist.
// gulir: baris tab satu baris dan bisa digeser ke samping bila tidak muat (label panjang di HP);
// tab aktif digeser ke layar setiap kali berganti. Tanpa gulir, tampilan sama seperti sebelumnya.
const Tab = ({
  daftar,
  aktif,
  onGanti,
  label,
  gaya = 'segmen',
  ujung = null,
  gulir = false,
  jarak = 'normal',
  children,
}) => {
  const idDasar = useId();
  const refTab = useRef({});
  const g = GAYA[gaya];
  // gulir: `flex-wrap` gaya pil diganti (dua kelas yang saling bertentangan tidak boleh dipasang bersama)
  const idTab = (nilai) => `${idDasar}-tab-${nilai}`;
  const idPanel = `${idDasar}-panel`;

  useEffect(() => {
    if (!gulir) return;
    refTab.current[aktif]?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [aktif, gulir]);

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
    <div className={`flex flex-col ${JARAK[jarak].wadah}`}>
      <div className={ujung ? 'flex flex-wrap items-center justify-between gap-2' : 'contents'}>
        <div
          role="tablist"
          aria-label={label}
          className={`${gulir ? g.daftar.replace('flex-wrap', 'flex-nowrap') : g.daftar} ${JARAK[jarak].daftar} ${gulir ? 'overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:thin]' : ''}`}
        >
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
                className={`${g.tab} ${dipilih ? g.aktif : g.pasif} ${gulir ? 'shrink-0 whitespace-nowrap' : ''}`}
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

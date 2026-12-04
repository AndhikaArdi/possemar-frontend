import { useId, useState } from 'react';
import { BATAS } from '@data/batas';
import { FILTER_KOSONG, alamatCari, jumlahFilterAktif, saranCari } from '@helpers/filterPencarian';
import { useRingkasanKantor } from '@hooks/data/publik';
import FilterPencarian from './FilterPencarian';
import Ikon from './Ikon';
import Modal from './Modal';

const GAYA = {
  hero: {
    form: 'flex-wrap gap-2 rounded-[28px] bg-putih p-2 ring-3 ring-emas/45 sm:flex-nowrap sm:rounded-full',
    isian: 'flex-[1_1_240px] pl-3',
    input: 'px-2 py-3 text-16',
    ikon: 20,
  },
  navbar: {
    form: 'h-[46px] gap-2 rounded-full border border-garis-isian bg-putih pr-1.5 pl-3.5 focus-within:border-sogan focus-within:ring-1 focus-within:ring-sogan',
    isian: 'flex-1',
    input: 'text-15',
    ikon: 18,
  },
};

// Daftar saran di bawah isian (pola combobox ARIA)
const DaftarSaran = ({ id, saran, aktif, onPilih }) => (
  <ul
    id={id}
    role="listbox"
    aria-label="Saran pencarian"
    className="absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-isian border border-garis bg-putih py-1 text-left shadow-kartu"
  >
    {saran.map((s, i) => (
      <li
        key={`${s.jenis}-${s.id}`}
        id={`${id}-${i}`}
        role="option"
        aria-selected={i === aktif}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => onPilih(s)}
        className={`flex cursor-pointer items-center gap-2.5 px-3.5 py-2.5 text-15 text-teks ${i === aktif ? 'bg-gading' : 'hover:bg-gading'}`}
      >
        <span aria-hidden="true" className="text-teks-2">
          <Ikon nama={s.jenis === 'kecamatan' ? 'lokasi' : 'cari'} ukuran={16} />
        </span>
        <span className="min-w-0 flex-1 truncate">{s.label}</span>
        <span className="shrink-0 text-13 text-teks-2">
          {s.jenis === 'kecamatan' ? 'Kecamatan' : s.keterangan}
        </span>
      </li>
    ))}
  </ul>
);

const TombolPanel = ({ onHapus, onCari }) => (
  <div className="flex flex-wrap justify-end gap-2.5">
    <button
      type="button"
      onClick={onHapus}
      className="min-h-11 rounded-full px-4 text-14 font-semibold text-sogan hover:bg-gading"
    >
      Hapus filter
    </button>
    <button
      type="button"
      onClick={onCari}
      className="min-h-11 rounded-full bg-sogan px-6 text-15 font-bold text-putih hover:bg-sogan-tua"
    >
      Cari
    </button>
  </div>
);

// Kolom cari + saran saat mengetik + tombol Filter (panel). Hero memakai varian "hero",
// navbar varian "navbar"; layar penuh ponsel menampilkan filter langsung di bawah isian.
const KolomCari = ({
  varian = 'navbar',
  awal = FILTER_KOSONG,
  onCari,
  onBukaKantor,
  login = false,
  adaLokasi = false,
  filterSebaris = false,
  otomatisFokus = false,
  className = '',
}) => {
  const [kata, setKata] = useState(awal.q);
  const [filter, setFilter] = useState(awal);
  const [saranTerbuka, setSaranTerbuka] = useState(false);
  const [aktif, setAktif] = useState(-1);
  const [perluData, setPerluData] = useState(false);
  const [panelTerbuka, setPanelTerbuka] = useState(false);
  const idIsian = useId();
  const idSaran = useId();
  const gaya = GAYA[varian];

  const ringkasan = useRingkasanKantor({ enabled: perluData });
  const saran = saranTerbuka ? saranCari(ringkasan.data ?? [], kata) : [];
  const tampilSaran = saran.length > 0;
  const jumlahFilter = jumlahFilterAktif(filter);

  const kirim = (ubahan = {}) => {
    setSaranTerbuka(false);
    setPanelTerbuka(false);
    onCari(alamatCari({ ...filter, q: kata, ...ubahan }));
  };

  const pilih = (s) => {
    setSaranTerbuka(false);
    if (s.jenis === 'kecamatan') kirim({ q: '', kecamatan: s.id });
    else onBukaKantor(s.id);
  };

  const tanganiTombol = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSaranTerbuka(true);
      if (!tampilSaran) return;
      const langkah = e.key === 'ArrowDown' ? 1 : -1;
      // -1 = kembali ke isian; berputar di kedua ujung
      setAktif((i) => {
        const j = i + langkah;
        if (j < -1) return saran.length - 1;
        if (j >= saran.length) return -1;
        return j;
      });
    } else if (e.key === 'Enter' && tampilSaran && aktif >= 0) {
      e.preventDefault();
      pilih(saran[aktif]);
    } else if (e.key === 'Escape' && tampilSaran) {
      e.preventDefault();
      setSaranTerbuka(false);
      setAktif(-1);
    }
  };

  const tombolFilter = (
    <button
      type="button"
      onClick={() => setPanelTerbuka((t) => !t)}
      aria-label={jumlahFilter ? `Buka filter, ${jumlahFilter} aktif` : 'Buka filter'}
      aria-expanded={filterSebaris ? panelTerbuka : undefined}
      aria-haspopup={filterSebaris ? undefined : 'dialog'}
      className={
        varian === 'hero'
          ? 'inline-flex min-h-12 flex-1 items-center justify-center gap-1.5 rounded-full border border-garis bg-putih px-4 text-15 font-semibold text-teks hover:bg-gading sm:flex-none'
          : 'flex h-9 shrink-0 items-center justify-center gap-1 rounded-full bg-garis-pemisah px-2.5 text-13 font-bold text-teks hover:bg-kerangka'
      }
    >
      <Ikon nama="filter" ukuran={varian === 'hero' ? 18 : 16} />
      {varian === 'hero' && 'Filter'}
      {jumlahFilter > 0 && <span>({jumlahFilter})</span>}
    </button>
  );

  const isianFilter = (
    <FilterPencarian nilai={filter} onUbah={setFilter} login={login} adaLokasi={adaLokasi} />
  );

  return (
    <div className={className}>
      <form
        role="search"
        aria-label="Cari kantor pos"
        onSubmit={(e) => {
          e.preventDefault();
          kirim();
        }}
        className={`relative flex w-full items-center ${gaya.form}`}
      >
        <div className={`relative flex min-w-0 items-center ${gaya.isian}`}>
          <span aria-hidden="true" className="flex items-center text-teks-2">
            <Ikon nama="cari" ukuran={gaya.ikon} />
          </span>
          <label htmlFor={idIsian} className="sr-only">
            Cari kantor pos
          </label>
          <input
            id={idIsian}
            type="search"
            role="combobox"
            aria-expanded={tampilSaran}
            aria-controls={tampilSaran ? idSaran : undefined}
            aria-autocomplete="list"
            aria-activedescendant={tampilSaran && aktif >= 0 ? `${idSaran}-${aktif}` : undefined}
            value={kata}
            maxLength={BATAS.teksCari.maks}
            onChange={(e) => {
              setKata(e.target.value);
              setSaranTerbuka(true);
              setAktif(-1);
              setPerluData(true);
            }}
            onFocus={() => setPerluData(true)}
            onBlur={() => setSaranTerbuka(false)}
            onKeyDown={tanganiTombol}
            placeholder={
              varian === 'hero' ? 'Nama kantor pos, jalan, atau kecamatan' : 'Cari kantor pos'
            }
            autoComplete="off"
            data-fokus-awal={otomatisFokus ? '' : undefined}
            className={`min-w-0 flex-1 bg-transparent text-teks outline-hidden placeholder:text-teks-2 ${gaya.input}`}
          />
        </div>
        {tampilSaran && <DaftarSaran id={idSaran} saran={saran} aktif={aktif} onPilih={pilih} />}

        {varian === 'hero' ? (
          <div className="flex flex-1 gap-2 sm:flex-none">
            {tombolFilter}
            <button
              type="submit"
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-sogan px-6 text-15 font-bold text-putih hover:bg-sogan-tua sm:flex-none"
            >
              Cari
            </button>
          </div>
        ) : (
          tombolFilter
        )}
      </form>

      {filterSebaris && panelTerbuka && (
        <div className="mt-4 flex flex-col gap-4">
          {isianFilter}
          <TombolPanel onHapus={() => setFilter({ ...FILTER_KOSONG })} onCari={() => kirim()} />
        </div>
      )}

      {!filterSebaris && (
        <Modal
          terbuka={panelTerbuka}
          onTutup={() => setPanelTerbuka(false)}
          judul="Filter pencarian"
          lebar="besar"
        >
          <div className="flex flex-col gap-5">
            {isianFilter}
            <TombolPanel onHapus={() => setFilter({ ...FILTER_KOSONG })} onCari={() => kirim()} />
          </div>
        </Modal>
      )}
    </div>
  );
};

export default KolomCari;

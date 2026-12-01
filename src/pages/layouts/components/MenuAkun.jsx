import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';
import BadgeJumlah from '@components/BadgeJumlah';
import FotoOrang from '@components/FotoOrang';
import { urlFoto } from '@helpers/avatar';
import { potongTeks } from '@helpers/format';
import Ikon from './Ikon';

const MAKS_NAMA = 16;

const daftarItem = (menu) => [...(menu?.querySelectorAll('[role="menuitem"]') ?? [])];

const KELAS_ITEM =
  'flex min-h-11 items-center justify-between gap-2 rounded-tombol px-3 text-left font-semibold ' +
  'hover:bg-krem focus:bg-krem';

const MenuAkun = ({ pengguna, jumlahPesan = 0, onKeluar }) => {
  const [terbuka, setTerbuka] = useState(false);
  const refWadah = useRef(null);
  const refTombol = useRef(null);
  const refMenu = useRef(null);
  const refAwal = useRef('pertama');
  const idMenu = useId();
  const nama = pengguna.nama_tampilan;

  useEffect(() => {
    if (!terbuka) return undefined;
    const item = daftarItem(refMenu.current);
    (refAwal.current === 'terakhir' ? item.at(-1) : item[0])?.focus();
    const klikLuar = (e) => {
      if (!refWadah.current?.contains(e.target)) setTerbuka(false);
    };
    document.addEventListener('mousedown', klikLuar);
    return () => document.removeEventListener('mousedown', klikLuar);
  }, [terbuka]);

  const buka = (awal) => {
    refAwal.current = awal;
    setTerbuka(true);
  };

  const tutup = (kembalikanFokus) => {
    setTerbuka(false);
    if (kembalikanFokus) refTombol.current?.focus();
  };

  const tombolTombol = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      buka(e.key === 'ArrowUp' ? 'terakhir' : 'pertama');
    }
  };

  const tombolMenu = (e) => {
    const item = daftarItem(e.currentTarget);
    const i = item.indexOf(document.activeElement);
    const pindah = (j) => {
      e.preventDefault();
      item[(j + item.length) % item.length]?.focus();
    };
    if (e.key === 'ArrowDown') pindah(i + 1);
    else if (e.key === 'ArrowUp') pindah(i - 1);
    else if (e.key === 'Home') pindah(0);
    else if (e.key === 'End') pindah(item.length - 1);
    else if (e.key === 'Escape') {
      e.preventDefault();
      tutup(true);
    } else if (e.key === 'Tab') setTerbuka(false);
  };

  return (
    <div ref={refWadah} className="relative">
      <button
        ref={refTombol}
        type="button"
        aria-haspopup="menu"
        aria-expanded={terbuka}
        aria-controls={terbuka ? idMenu : undefined}
        onClick={() => (terbuka ? tutup(false) : buka('pertama'))}
        onKeyDown={tombolTombol}
        title={nama.length > MAKS_NAMA ? nama : undefined}
        className={`flex items-center gap-2.5 rounded-full border py-[5px] pr-3 pl-[5px] font-semibold ${terbuka ? 'border-emas bg-skor' : 'border-garis bg-putih hover:bg-gading'}`}
      >
        <FotoOrang src={urlFoto(pengguna.foto)} nama={nama} id={pengguna.id} ukuran={36} />
        <span className="sr-only">Menu akun</span> {potongTeks(nama, MAKS_NAMA)}
        <Ikon
          nama="panah"
          ukuran={16}
          tebal={2.4}
          className={`text-sogan transition-transform ${terbuka ? 'rotate-180' : ''}`}
        />
      </button>

      {terbuka && (
        <div
          ref={refMenu}
          id={idMenu}
          role="menu"
          aria-label="Menu akun"
          onKeyDown={tombolMenu}
          className="absolute top-[54px] right-0 z-50 flex w-[220px] flex-col rounded-kotak border border-t-3 border-garis border-t-emas bg-putih p-1.5 shadow-menu"
        >
          <Link
            role="menuitem"
            tabIndex={-1}
            to="/profil"
            onClick={() => tutup(false)}
            className={KELAS_ITEM}
          >
            Profil
          </Link>
          <Link
            role="menuitem"
            tabIndex={-1}
            to="/profil/favorit"
            onClick={() => tutup(false)}
            className={KELAS_ITEM}
          >
            Favorit
          </Link>
          <Link
            role="menuitem"
            tabIndex={-1}
            to="/profil/pesan"
            onClick={() => tutup(false)}
            className={KELAS_ITEM}
          >
            Pesan diterima
            <BadgeJumlah jumlah={jumlahPesan} label="pesan belum dibaca" />
          </Link>
          <div role="separator" className="my-1 h-px bg-garis-pemisah" />
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              tutup(false);
              onKeluar();
            }}
            className={`${KELAS_ITEM} text-bahaya`}
          >
            Keluar
          </button>
        </div>
      )}
    </div>
  );
};

export default MenuAkun;

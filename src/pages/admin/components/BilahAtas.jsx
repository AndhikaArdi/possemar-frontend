import { useOutletContext } from 'react-router';
import Tombol from '@components/Tombol';
import { tanggalPendek } from '@helpers/format';
import FilterGlobal from './FilterGlobal';
import IkonAdmin from './IkonAdmin';
import PenandaPekerjaan from './PenandaPekerjaan';

const BilahAtas = ({ eyebrow, judul, filter = false, diperbaruiPada, onEkspor, children }) => {
  const konteks = useOutletContext();
  const bukaMenu = konteks?.bukaMenu;
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-garis bg-putih px-4 py-4 sm:px-7">
      {bukaMenu && (
        <button
          type="button"
          aria-label="Buka menu admin"
          aria-haspopup="dialog"
          onClick={bukaMenu}
          className="flex size-10 items-center justify-center rounded-tombol border border-garis-isian hover:bg-gading lg:hidden"
        >
          <IkonAdmin nama="menu" ukuran={20} tebal={2} />
        </button>
      )}
      <div className="min-w-0 flex-[1_1_220px]">
        {eyebrow && <p className="text-12 text-teks-2">{eyebrow}</p>}
        <h1 className="mt-0.5 text-22 font-extrabold">{judul}</h1>
      </div>
      {konteks?.bukaPekerjaan && <PenandaPekerjaan onBuka={konteks.bukaPekerjaan} />}
      {filter && <FilterGlobal />}
      {diperbaruiPada && (
        <span className="text-13 text-teks-2">Data diperbarui {tanggalPendek(diperbaruiPada)}</span>
      )}
      {children}
      {onEkspor && (
        <Tombol onClick={onEkspor}>
          <IkonAdmin nama="unduh" ukuran={16} tebal={2} />
          Ekspor
        </Tombol>
      )}
    </header>
  );
};

export default BilahAtas;

import { Link } from 'react-router';
import BadgeJumlah from '@components/BadgeJumlah';
import FotoOrang from '@components/FotoOrang';
import { urlFoto } from '@helpers/avatar';
import { potongTeks } from '@helpers/format';
import { useMenuTombol } from '@hooks/useMenuTombol';
import Ikon from '@components/Ikon';

const MAKS_NAMA = 16;

const KELAS_ITEM =
  'flex min-h-11 items-center justify-between gap-2 rounded-tombol px-3 text-left font-semibold ' +
  'hover:bg-krem focus:bg-krem';

const MenuAkun = ({ pengguna, jumlahPesan = 0, onKeluar }) => {
  const { terbuka, tutup, refWadah, propsTombol, propsMenu } = useMenuTombol();
  const nama = pengguna.nama_tampilan;

  return (
    <div ref={refWadah} className="relative">
      <button
        {...propsTombol}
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
          {...propsMenu}
          aria-label="Menu akun"
          className="absolute top-[54px] right-0 z-50 flex w-[220px] flex-col rounded-kotak border border-t-3 border-garis border-t-emas bg-putih p-1.5 shadow-menu"
        >
          <Link
            role="menuitem"
            tabIndex={-1}
            to="/profil"
            onClick={() => tutup()}
            className={KELAS_ITEM}
          >
            Profil
          </Link>
          <Link
            role="menuitem"
            tabIndex={-1}
            to="/profil/favorit"
            onClick={() => tutup()}
            className={KELAS_ITEM}
          >
            Favorit
          </Link>
          <Link
            role="menuitem"
            tabIndex={-1}
            to="/profil/pesan"
            onClick={() => tutup()}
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
              tutup();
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

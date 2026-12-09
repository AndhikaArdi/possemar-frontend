import { useState } from 'react';
import { Link } from 'react-router';
import BadgeJumlah from '@components/BadgeJumlah';
import Modal from '@components/Modal';
import Ikon from '@components/Ikon';

const KELAS_ITEM =
  'flex min-h-12 items-center justify-between gap-2 rounded-tombol px-3 text-16 font-semibold ' +
  'hover:bg-krem aria-[current=page]:bg-chip-aktif aria-[current=page]:text-sogan-tua';

const MenuPonsel = ({ tautanUtama, login, jumlahPesan, keMasuk, onKeluar }) => {
  const [terbuka, setTerbuka] = useState(false);
  const tutup = () => setTerbuka(false);

  return (
    <>
      <button
        type="button"
        aria-label="Buka menu"
        aria-haspopup="dialog"
        aria-expanded={terbuka}
        onClick={() => setTerbuka(true)}
        className="flex size-11 items-center justify-center rounded-full hover:bg-krem"
      >
        <Ikon nama="menu" ukuran={22} />
      </button>
      <Modal terbuka={terbuka} onTutup={tutup} judul="Menu" tampilan="samping">
        <nav aria-label="Menu ponsel" className="flex flex-col gap-1">
          {tautanUtama.map((t) => (
            <Link
              key={t.label}
              to={t.ke}
              aria-current={t.aktif ? 'page' : undefined}
              onClick={tutup}
              className={KELAS_ITEM}
            >
              {t.label}
            </Link>
          ))}
          {login && (
            <>
              <Link to="/profil/pesan" onClick={tutup} className={KELAS_ITEM}>
                Pesan diterima
                <BadgeJumlah jumlah={jumlahPesan} label="pesan belum dibaca" />
              </Link>
              <Link to="/profil" onClick={tutup} className={KELAS_ITEM}>
                Profil
              </Link>
            </>
          )}
        </nav>
        <div className="mt-auto border-t border-garis-pemisah pt-3">
          {login ? (
            <button
              type="button"
              onClick={() => {
                tutup();
                onKeluar();
              }}
              className={`${KELAS_ITEM} w-full text-bahaya`}
            >
              Keluar
            </button>
          ) : (
            <Link
              to={keMasuk}
              onClick={tutup}
              className="flex min-h-12 w-full items-center justify-center rounded-full bg-sogan px-5 text-16 font-semibold text-putih hover:bg-sogan-tua"
            >
              Masuk
            </Link>
          )}
        </div>
      </Modal>
    </>
  );
};

export default MenuPonsel;

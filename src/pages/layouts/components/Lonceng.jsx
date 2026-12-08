import { useEffect, useId, useRef, useState } from 'react';
import BadgeJumlah from '@components/BadgeJumlah';
import Modal from '@components/Modal';
import { layarDesktop } from '@helpers/layar';
import Ikon from '@components/Ikon';
import PanelNotifikasi from './PanelNotifikasi';

const Lonceng = ({
  notifikasi,
  keadaan = 'siap',
  onMuatUlang,
  jumlahBelumDibaca,
  onTandaiDibaca,
  onTandaiSemua,
}) => {
  const [terbuka, setTerbuka] = useState(null); // null | 'tarik' | 'penuh'
  const refWadah = useRef(null);
  const refTombol = useRef(null);
  const refPanel = useRef(null);
  const idPanel = useId();

  const tutup = (kembalikanFokus = false) => {
    setTerbuka(null);
    if (kembalikanFokus) refTombol.current?.focus();
  };

  useEffect(() => {
    if (terbuka !== 'tarik') return undefined;
    refPanel.current?.querySelector('a, button')?.focus();
    const klikLuar = (e) => {
      if (!refWadah.current?.contains(e.target)) setTerbuka(null);
    };
    const tekanEsc = (e) => {
      if (e.key !== 'Escape') return;
      setTerbuka(null);
      refTombol.current?.focus();
    };
    document.addEventListener('mousedown', klikLuar);
    document.addEventListener('keydown', tekanEsc);
    return () => {
      document.removeEventListener('mousedown', klikLuar);
      document.removeEventListener('keydown', tekanEsc);
    };
  }, [terbuka]);

  const pilih = (n) => {
    onTandaiDibaca(n.id);
    tutup();
  };

  const isi = (tampilJudul) => (
    <PanelNotifikasi
      notifikasi={notifikasi}
      keadaan={keadaan}
      onMuatUlang={onMuatUlang}
      jumlahBelumDibaca={jumlahBelumDibaca}
      onPilih={pilih}
      onTandaiSemua={onTandaiSemua}
      onTutup={() => tutup()}
      tampilJudul={tampilJudul}
    />
  );

  const label =
    jumlahBelumDibaca > 0 ? `Notifikasi, ${jumlahBelumDibaca} belum dibaca` : 'Notifikasi';

  return (
    <div ref={refWadah} className="relative">
      <button
        ref={refTombol}
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={terbuka !== null}
        aria-controls={terbuka === 'tarik' ? idPanel : undefined}
        onClick={() => (terbuka ? tutup() : setTerbuka(layarDesktop() ? 'tarik' : 'penuh'))}
        className={`relative flex size-11 items-center justify-center rounded-full border ${terbuka ? 'border-emas bg-skor' : 'border-transparent hover:bg-krem'}`}
      >
        <Ikon nama="lonceng" ukuran={20} />
        {jumlahBelumDibaca > 0 && (
          <span
            aria-hidden="true"
            className="absolute top-1 right-[3px] rounded-full ring-2 ring-putih"
          >
            <BadgeJumlah jumlah={jumlahBelumDibaca} />
          </span>
        )}
      </button>

      {terbuka === 'tarik' && (
        <div
          ref={refPanel}
          id={idPanel}
          role="dialog"
          aria-label="Notifikasi"
          onBlur={(e) => {
            // Fokus keluar dari panel (Tab melewati item terakhir): panel ditutup
            if (e.relatedTarget && !refWadah.current?.contains(e.relatedTarget)) tutup();
          }}
          className="absolute top-14 right-[-150px] z-50 w-[420px] rounded-dialog border border-t-3 border-garis border-t-emas bg-putih shadow-dialog"
        >
          {isi(true)}
        </div>
      )}

      <Modal
        terbuka={terbuka === 'penuh'}
        onTutup={() => tutup()}
        judul="Notifikasi"
        tampilan="penuh"
      >
        {isi(false)}
      </Modal>
    </div>
  );
};

export default Lonceng;

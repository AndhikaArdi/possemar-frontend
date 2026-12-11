import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

const YANG_BISA_DIFOKUS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), ' +
  'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const daftarFokus = (wadah) => (wadah ? [...wadah.querySelectorAll(YANG_BISA_DIFOKUS)] : []);

const LEBAR = {
  sedang: 'max-w-[480px] admin:max-w-[500px]',
  besar: 'max-w-[640px]',
  lebar: 'max-w-[760px]', // dialog bertahap admin (Tambah kantor pos)
};

const TAMPILAN = {
  tengah: {
    lapisan: 'items-center justify-center p-4',
    panel:
      'max-h-[calc(100vh-32px)] rounded-panel bg-putih p-7 text-teks admin:gap-3.5 ' +
      'admin:rounded-dialog admin:p-[22px] admin:shadow-dialog-admin',
    tutup: 'text-teks-2 hover:bg-gading hover:text-teks',
  },
  samping: {
    lapisan: 'items-stretch justify-end',
    panel: 'h-full max-w-[340px] bg-putih p-6 text-teks',
    tutup: 'text-teks-2 hover:bg-gading hover:text-teks',
  },
  // Panel samping lebar (form admin, mis. Ubah data kantor pos)
  panel: {
    lapisan: 'items-stretch justify-end',
    panel: 'h-full max-w-[480px] bg-putih p-[22px] text-teks',
    tutup: 'text-teks-2 hover:bg-gading hover:text-teks',
  },
  penuh: {
    lapisan: 'items-stretch',
    panel: 'h-full bg-putih p-5 text-teks',
    tutup: 'text-teks-2 hover:bg-gading hover:text-teks',
  },
  bawah: {
    lapisan: 'items-end',
    panel: 'max-h-[88vh] rounded-t-panel bg-putih p-5 text-teks',
    tutup: 'text-teks-2 hover:bg-gading hover:text-teks',
  },
  kiri: {
    lapisan: 'items-stretch justify-start',
    panel: 'latar-titik-rapat h-full max-w-[300px] px-4 py-5 text-teks',
    tutup: 'text-teks-2 hover:bg-gading hover:text-teks',
  },
  laci: {
    lapisan: 'items-stretch justify-start',
    panel: 'h-full max-w-[280px] bg-gelap px-3.5 py-5 text-teks-terang',
    tutup: 'text-teks-terang hover:bg-gelap-2 hover:text-putih',
  },
};

const Modal = ({
  id,
  terbuka,
  onTutup,
  judul,
  lebar = 'sedang',
  tampilan = 'tengah',
  judulTersembunyi = false,
  bahaya = false,
  tutupSaatKlikLuar = true,
  children,
}) => {
  const refPanel = useRef(null);
  const idJudul = useId();

  useEffect(() => {
    if (!terbuka) return undefined;
    const pemicu = document.activeElement;
    const akar = document.getElementById('root');
    const overflowLama = document.body.style.overflow;
    akar?.setAttribute('inert', '');
    document.body.style.overflow = 'hidden';

    const panel = refPanel.current;
    const awal = panel?.querySelector('[data-fokus-awal]') ?? daftarFokus(panel)[0] ?? panel;
    awal?.focus();

    return () => {
      akar?.removeAttribute('inert');
      document.body.style.overflow = overflowLama;
      if (pemicu instanceof HTMLElement) pemicu.focus();
    };
  }, [terbuka]);

  if (!terbuka) return null;

  const tanganiTombol = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      onTutup();
      return;
    }
    if (e.key !== 'Tab') return;
    const daftar = daftarFokus(refPanel.current);
    if (daftar.length === 0) {
      e.preventDefault();
      return;
    }
    const pertama = daftar[0];
    const terakhir = daftar[daftar.length - 1];
    const aktif = document.activeElement;
    if (e.shiftKey && (aktif === pertama || aktif === refPanel.current)) {
      e.preventDefault();
      terakhir.focus();
    } else if (!e.shiftKey && (aktif === terakhir || aktif === refPanel.current)) {
      e.preventDefault();
      pertama.focus();
    }
  };

  const tanganiKlikLapisan = (e) => {
    if (tutupSaatKlikLuar && e.target === e.currentTarget) onTutup();
  };

  const t = TAMPILAN[tampilan];

  return createPortal(
    <div
      data-testid="lapisan-modal"
      onMouseDown={tanganiKlikLapisan}
      className={`fixed inset-0 z-50 flex bg-overlay ${t.lapisan}`}
    >
      <div
        ref={refPanel}
        id={id}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        tabIndex={-1}
        onKeyDown={tanganiTombol}
        className={`relative flex w-full flex-col gap-4 overflow-y-auto shadow-dialog focus:outline-none ${t.panel} ${tampilan === 'tengah' ? LEBAR[lebar] : ''} ${bahaya ? 'border-t-[6px] border-bahaya' : ''}`}
      >
        <h2
          id={idJudul}
          className={judulTersembunyi ? 'sr-only' : 'pr-10 text-22 font-extrabold admin:text-18'}
        >
          {judul}
        </h2>
        {children}
        {/* Di akhir DOM agar urutan Tab dimulai dari isi dialog; tampil di pojok kanan atas */}
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup"
          className={`absolute top-4 right-4 flex size-10 items-center justify-center rounded-full text-18 admin:rounded-tombol ${t.tutup}`}
        >
          <span aria-hidden="true">✕</span>
        </button>
      </div>
    </div>,
    document.body,
  );
};

export default Modal;

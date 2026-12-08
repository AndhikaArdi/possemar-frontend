import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import BadgeJumlah from '@components/BadgeJumlah';
import Ikon from '@components/Ikon';
import Modal from '@components/Modal';
import { MENU_PROFIL } from '@data/menuProfil';
import { useGulirSaatPindah } from '@hooks/useGulirSaatPindah';
import { useLayarDesktop } from '@hooks/useLayarDesktop';
import { useNotifikasiTerbaru } from '@hooks/useNotifikasi';
import { useSesi } from '@hooks/useSesi';
import IsiMenuProfil from './components/IsiMenuProfil';
import LewatiKeKonten from './components/LewatiKeKonten';

const ID_PANEL = 'panel-menu-profil';

const KELAS_KEMBALI =
  'flex min-h-11 items-center gap-2 rounded-tombol pr-2 text-15 font-bold hover:text-sogan';

// Menu yang cocok dengan alamat; yang terpanjang menang (/profil/pesan/12 → Pesan diterima)
const menuAktif = (pathname) =>
  MENU_PROFIL.filter((m) => pathname === m.ke || pathname.startsWith(`${m.ke}/`)).sort(
    (a, b) => b.ke.length - a.ke.length,
  )[0] ?? null;

// Halaman Profil: sidebar di ≥ 1024 px; di layar lebih sempit bilah atas dengan tombol
// hamburger yang membuka panel menu dari kiri.
const LayoutProfil = () => {
  const sesi = useSesi();
  const notif = useNotifikasiTerbaru(sesi.status === 'login');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const desktop = useLayarDesktop();
  const [panel, setPanel] = useState(false);
  const pengguna = sesi.pengguna;
  const badge = { notifikasi: notif.jumlahBelumDibaca, pesan: sesi.jumlahPesanBelumDibaca };
  // Jumlah notifikasi sudah termasuk balasan (Pesan diterima), jadi tidak dijumlah dua kali
  const belumDibaca = badge.notifikasi ?? 0;
  const aktif = menuAktif(pathname);
  useGulirSaatPindah();

  // Layar dilebarkan ke ≥ 1024 px: panel ditutup (sidebar mengambil alih)
  if (desktop && panel) setPanel(false);

  const keluar = async () => {
    setPanel(false);
    await sesi.keluar();
    navigate('/');
  };

  return (
    <div className="latar-titik flex min-h-screen flex-col text-15 lg:flex-row">
      <LewatiKeKonten />

      <div className="latar-titik-rapat sticky top-0 z-30 flex items-center gap-2 border-b-3 border-emas px-3 py-2 lg:hidden">
        <button
          type="button"
          onClick={() => setPanel(true)}
          aria-label={belumDibaca > 0 ? `Menu profil, ${belumDibaca} belum dibaca` : 'Menu profil'}
          aria-haspopup="dialog"
          aria-expanded={panel}
          aria-controls={ID_PANEL}
          className="relative flex size-11 shrink-0 items-center justify-center rounded-tombol border border-garis-isian bg-putih hover:bg-gading"
        >
          <Ikon nama="menu" ukuran={22} />
          <span aria-hidden="true" className="absolute -top-1.5 -right-1.5">
            <BadgeJumlah jumlah={belumDibaca} />
          </span>
        </button>
        <p className="min-w-0 flex-1 truncate font-extrabold">{aktif?.label ?? 'Profil'}</p>
        <NavLink to="/" className={`${KELAS_KEMBALI} shrink-0`}>
          <Ikon nama="kembali" ukuran={20} />
          Beranda
        </NavLink>
      </div>

      <aside className="latar-titik-rapat hidden w-[300px] shrink-0 flex-col gap-5 border-r-3 border-emas px-4 py-5 lg:flex">
        <NavLink to="/" className={`${KELAS_KEMBALI} self-start`}>
          <Ikon nama="kembali" ukuran={20} />
          Kembali ke Beranda
        </NavLink>
        <IsiMenuProfil pengguna={pengguna} badge={badge} onKeluar={keluar} />
      </aside>

      <Modal
        id={ID_PANEL}
        terbuka={panel}
        onTutup={() => setPanel(false)}
        judul="Menu profil"
        judulTersembunyi
        tampilan="kiri"
      >
        <IsiMenuProfil
          pengguna={pengguna}
          badge={badge}
          onPilih={() => setPanel(false)}
          onKeluar={keluar}
          diPanel
        />
      </Modal>

      <main
        id="konten"
        tabIndex={-1}
        className="min-w-0 flex-1 p-4 focus:outline-none sm:p-8 lg:max-w-[1140px]"
      >
        <Outlet />
      </main>
    </div>
  );
};

export default LayoutProfil;

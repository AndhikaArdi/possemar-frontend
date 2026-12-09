import { useState } from 'react';
import { Outlet, useLocation, useMatches } from 'react-router';
import { useInfo } from '@hooks/data/publik';
import { useGulirSaatPindah } from '@hooks/useGulirSaatPindah';
import { useNotifikasiTerbaru } from '@hooks/useNotifikasi';
import { useSesi } from '@hooks/useSesi';
import Footer from './components/Footer';
import LewatiKeKonten from './components/LewatiKeKonten';
import Navbar from './components/Navbar';

const LayoutUser = () => {
  const [heroTerlihat, setHeroTerlihat] = useState(null);
  const { pathname } = useLocation();
  const footerRapat = useMatches().some((m) => m.handle?.footerRapat);
  const sesi = useSesi();
  const notif = useNotifikasiTerbaru(sesi.status === 'login');
  const info = useInfo();
  const tampilCari = pathname !== '/' || heroTerlihat === false;
  useGulirSaatPindah();

  return (
    <div className="latar-titik flex min-h-screen flex-col text-15">
      <LewatiKeKonten />
      <Navbar
        sesi={sesi}
        tampilCari={tampilCari}
        notifikasi={notif.notifikasi}
        keadaanNotifikasi={notif.keadaan}
        onMuatUlangNotifikasi={notif.muatUlang}
        jumlahNotifBelumDibaca={notif.jumlahBelumDibaca}
        onTandaiDibaca={notif.tandaiDibaca}
        onTandaiSemua={notif.tandaiSemuaDibaca}
        onKeluar={sesi.keluar}
      />
      <main id="konten" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
        <Outlet context={{ setHeroTerlihat }} />
      </main>
      <Footer diperbaruiPada={info.data?.data_diperbarui_pada ?? null} rapat={footerRapat} />
    </div>
  );
};

export default LayoutUser;

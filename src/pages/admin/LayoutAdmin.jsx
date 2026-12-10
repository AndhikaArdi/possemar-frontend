import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import Modal from '@components/Modal';
import { alamatPekerjaan } from '@helpers/pekerjaan';
import { useSesiAdmin } from '@hooks/useSesiAdmin';
import { useSisiAdmin } from '@hooks/useSisiAdmin';
import LewatiKeKonten from '@layouts/components/LewatiKeKonten';
import Sidebar from './components/Sidebar';

const LayoutAdmin = () => {
  const [laci, setLaci] = useState(false);
  const sesi = useSesiAdmin();
  const navigate = useNavigate();

  useSisiAdmin();
  // Penanda pekerjaan di bilah atas; status 'wajibGanti' (kata sandi sementara) tidak memantau
  const pantauPekerjaan = sesi.status === 'login';

  const keluar = async () => {
    setLaci(false);
    await sesi.keluar();
    navigate('/dashboard-admin/masuk');
  };

  const isiSidebar = (diLaci) => (
    <Sidebar
      admin={sesi.status === 'login' ? sesi.admin : null}
      jumlahAntrean={sesi.jumlahAntrean}
      onKeluar={keluar}
      onPilih={diLaci ? () => setLaci(false) : undefined}
      diLaci={diLaci}
    />
  );

  return (
    <div className="flex min-h-screen bg-krem text-14 text-teks tabular-nums">
      <LewatiKeKonten />
      <aside
        aria-label="Menu admin"
        className="sticky top-0 hidden h-screen w-[264px] shrink-0 overflow-y-auto bg-gelap px-3.5 py-5 text-teks-terang lg:block"
      >
        {isiSidebar(false)}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Outlet
          context={{
            bukaMenu: () => setLaci(true),
            bukaPekerjaan: pantauPekerjaan ? (p) => navigate(alamatPekerjaan(p)) : null,
          }}
        />
      </div>
      <Modal
        terbuka={laci}
        onTutup={() => setLaci(false)}
        judul="Menu admin"
        judulTersembunyi
        tampilan="laci"
      >
        {isiSidebar(true)}
      </Modal>
    </div>
  );
};

export default LayoutAdmin;

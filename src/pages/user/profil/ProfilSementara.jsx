import { useLocation } from 'react-router';
import KeadaanMuat from '@components/KeadaanMuat';
import { MENU_PROFIL } from '@data/menuProfil';

const ProfilSementara = () => {
  const { pathname } = useLocation();
  const menu = MENU_PROFIL.find((m) => m.ke === pathname) ?? MENU_PROFIL[0];
  return (
    <section className="flex max-w-[1000px] flex-col gap-5">
      <h1 className="text-28 font-extrabold">{menu.label}</h1>
      <KeadaanMuat jenis="kosong" judul="Segera hadir" pesan="Isi menu ini dibangun di Fase 5." />
    </section>
  );
};

export default ProfilSementara;

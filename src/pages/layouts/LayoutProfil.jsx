import { NavLink, Outlet, useNavigate } from 'react-router';
import BadgeJumlah from '@components/BadgeJumlah';
import FotoOrang from '@components/FotoOrang';
import { MENU_PROFIL } from '@data/menuProfil';
import { urlFoto } from '@helpers/avatar';
import { useNotifikasiTerbaru } from '@hooks/useNotifikasi';
import { useSesi } from '@hooks/useSesi';
import Ikon from './components/Ikon';
import LewatiKeKonten from './components/LewatiKeKonten';

const KELAS_MENU =
  'flex min-h-11 shrink-0 items-center justify-between gap-2 rounded-isian px-3.5 text-15 ' +
  'font-medium whitespace-nowrap hover:bg-gading aria-[current=page]:bg-chip-aktif ' +
  'aria-[current=page]:font-bold aria-[current=page]:text-sogan-tua';

const LayoutProfil = () => {
  const sesi = useSesi();
  const notif = useNotifikasiTerbaru(sesi.status === 'login');
  const navigate = useNavigate();
  const pengguna = sesi.pengguna;
  const badge = { notifikasi: notif.jumlahBelumDibaca, pesan: sesi.jumlahPesanBelumDibaca };

  const keluar = async () => {
    await sesi.keluar();
    navigate('/');
  };

  return (
    <div className="latar-titik flex min-h-screen flex-col text-15 lg:flex-row">
      <LewatiKeKonten />
      <aside className="latar-titik-rapat flex flex-col gap-4 border-b-3 border-emas px-4 py-4 lg:w-[300px] lg:shrink-0 lg:gap-5 lg:border-r-3 lg:border-b-0 lg:py-5">
        <NavLink
          to="/"
          className="flex min-h-11 items-center gap-2 self-start rounded-tombol pr-2 text-15 font-bold hover:text-sogan"
        >
          <Ikon nama="kembali" ukuran={20} />
          Kembali ke Beranda
        </NavLink>

        {pengguna && (
          <div className="flex items-center gap-3 p-1">
            <FotoOrang
              src={urlFoto(pengguna.foto)}
              nama={pengguna.nama_tampilan}
              id={pengguna.id}
              ukuran={48}
            />
            <div className="min-w-0">
              <p className="truncate font-extrabold" title={pengguna.nama_tampilan}>
                {pengguna.nama_tampilan}
              </p>
              <p className="text-13 text-teks-2">{pengguna.jumlah_ulasan} ulasan</p>
            </div>
          </div>
        )}

        <nav
          aria-label="Menu profil"
          className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {MENU_PROFIL.map((m) => (
            <NavLink key={m.kunci} to={m.ke} end className={KELAS_MENU}>
              {m.label}
              {m.badge && (
                <BadgeJumlah
                  jumlah={badge[m.badge]}
                  label={m.badge === 'pesan' ? 'pesan belum dibaca' : 'notifikasi belum dibaca'}
                />
              )}
            </NavLink>
          ))}
        </nav>

        {pengguna && (
          <button
            type="button"
            onClick={keluar}
            className="min-h-11 rounded-isian border border-garis bg-putih px-3.5 text-left font-semibold text-bahaya hover:bg-peringatan lg:mt-auto"
          >
            Keluar
          </button>
        )}
      </aside>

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

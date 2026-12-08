import { NavLink } from 'react-router';
import BadgeJumlah from '@components/BadgeJumlah';
import FotoOrang from '@components/FotoOrang';
import { MENU_PROFIL } from '@data/menuProfil';
import { urlFoto } from '@helpers/avatar';

const KELAS_MENU =
  'flex min-h-11 shrink-0 items-center justify-between gap-2 rounded-isian px-3.5 text-15 ' +
  'font-medium whitespace-nowrap hover:bg-gading aria-[current=page]:bg-chip-aktif ' +
  'aria-[current=page]:font-bold aria-[current=page]:text-sogan-tua';

// Isi menu profil yang sama untuk sidebar (≥ 1024 px) dan panel hamburger (< 1024 px):
// foto + nama, menu dengan badge, Keluar di bawah. onPilih dipanggil saat menu dipilih.
const IsiMenuProfil = ({ pengguna, badge, onPilih, onKeluar, diPanel = false }) => (
  <>
    {pengguna && (
      <div className={`flex items-center gap-3 p-1 ${diPanel ? 'pr-12' : ''}`}>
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

    <nav aria-label="Menu profil" className="flex flex-col gap-1">
      {MENU_PROFIL.map((m) => (
        <NavLink key={m.kunci} to={m.ke} end onClick={onPilih} className={KELAS_MENU}>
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
      <div className={`mt-auto ${diPanel ? 'border-t border-garis pt-4' : ''}`}>
        <button
          type="button"
          onClick={onKeluar}
          className="min-h-11 w-full rounded-isian border border-garis bg-putih px-3.5 text-left font-semibold text-bahaya hover:bg-peringatan"
        >
          Keluar
        </button>
      </div>
    )}
  </>
);

export default IsiMenuProfil;

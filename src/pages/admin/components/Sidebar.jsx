import { Link, useLocation } from 'react-router';
import BadgeJumlah from '@components/BadgeJumlah';
import Logo, { IkonPosSemar } from '@components/Logo';
import { LABEL_PERAN, menuAktif, menuUntukPeran } from '@data/menuAdmin';
import { inisial } from '@helpers/avatar';
import { queryFilter } from '@/utils/hooks/useFilterUrl';
import { useMenuTombol } from '@hooks/useMenuTombol';
import IkonAdmin from './IkonAdmin';

const KELAS_MENU =
  'flex min-h-10 items-center gap-2.5 rounded-tombol px-2.5 text-14 font-semibold ' +
  'text-teks-terang hover:bg-gelap-2 hover:text-putih aria-[current=page]:bg-gelap-2 ' +
  'aria-[current=page]:text-putih aria-[current=page]:shadow-[inset_0_0_0_1px_var(--color-garis-aktif)]';

const KELAS_ITEM_KARTU =
  'flex min-h-10 items-center gap-2.5 rounded-tombol px-2.5 text-14 hover:bg-gading focus:bg-gading';

const KartuNama = ({ admin, onKeluar, onPilih }) => {
  const { terbuka, tutup, refWadah, propsTombol, propsMenu } = useMenuTombol();
  return (
    <div ref={refWadah} className="relative mt-auto border-t border-garis-gelap pt-2.5">
      {terbuka && (
        <div className="absolute inset-x-0 bottom-[calc(100%+6px)] z-10 rounded-isian bg-putih p-1.5 text-teks shadow-menu-admin">
          <p className="px-2.5 pt-2 pb-1.5 text-12 text-teks-2">
            Masuk sebagai <strong className="text-teks">{admin.email}</strong>
          </p>
          <div {...propsMenu} aria-label="Menu akun admin" className="flex flex-col gap-0.5">
            <Link
              role="menuitem"
              tabIndex={-1}
              to="/dashboard-admin/saya"
              onClick={() => {
                tutup();
                onPilih?.();
              }}
              className={`${KELAS_ITEM_KARTU} font-semibold`}
            >
              <IkonAdmin nama="akun" />
              Profil saya
            </Link>
            <div role="separator" className="mx-1 my-0.5 h-px bg-pengganti" />
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                tutup();
                onKeluar();
              }}
              className={`${KELAS_ITEM_KARTU} font-bold text-peringatan-teks-2`}
            >
              <IkonAdmin nama="keluar" />
              Keluar
            </button>
          </div>
        </div>
      )}
      <button
        {...propsTombol}
        className={`flex min-h-[52px] w-full items-center gap-2.5 rounded-tombol px-2.5 py-2 text-left hover:bg-gelap-2 ${terbuka ? 'bg-gelap-2' : ''}`}
      >
        <span
          aria-hidden="true"
          className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-emas-muda text-13 font-extrabold text-gelap"
        >
          {inisial(admin.nama)}
        </span>
        <span className="flex min-w-0 flex-auto flex-col">
          <span className="truncate text-14 font-bold text-putih">{admin.nama}</span>
          <span className="text-12 text-teks-terang-2">{LABEL_PERAN[admin.peran]}</span>
        </span>
        <IkonAdmin
          nama="atas"
          ukuran={16}
          tebal={2}
          className={`text-teks-terang-2 transition-transform ${terbuka ? 'rotate-180' : ''}`}
        />
      </button>
    </div>
  );
};

const Sidebar = ({ admin, jumlahAntrean = 0, onKeluar, onPilih, diLaci = false }) => {
  const { pathname, search } = useLocation();
  const filter = queryFilter(new URLSearchParams(search));
  const grup = admin ? menuUntukPeran(admin.peran) : [];

  return (
    <div className="flex min-h-full flex-col gap-[18px]">
      <Link
        to={`/dashboard-admin${filter}`}
        onClick={onPilih}
        aria-label="PosSemar Admin, ke Ringkasan"
        className={`flex items-center gap-2.5 rounded-tombol px-2 py-1 ${diLaci ? 'mr-11' : ''}`}
      >
        <IkonPosSemar ukuran={34} garisEmas latar="fill-gelap-2" />
        <Logo varian="gelap" ukuran="sidebar" ikon={false} />
        <span className="ml-auto rounded-label border border-garis-gelap-2 px-1.5 py-0.5 text-11 font-bold tracking-[0.08em] text-emas-muda uppercase">
          Admin
        </span>
      </Link>
      <div aria-hidden="true" className="h-px bg-garis-gelap" />

      <nav aria-label="Navigasi admin" className="flex flex-col gap-4">
        {grup.map((g) => (
          <div key={g.judul ?? 'utama'} className="flex flex-col gap-0.5">
            {g.judul && (
              <p className="px-2.5 pb-1.5 text-11 font-bold tracking-[0.08em] text-label-terang uppercase">
                {g.judul}
              </p>
            )}
            {g.item.map((m) => (
              <Link
                key={m.kunci}
                data-kunci={m.kunci}
                to={`${m.ke}${m.filter ? filter : ''}`}
                aria-current={menuAktif(m, pathname) ? 'page' : undefined}
                onClick={onPilih}
                className={KELAS_MENU}
              >
                <IkonAdmin nama={m.ikon} />
                <span className="flex-auto">{m.label}</span>
                {m.badge === 'antrean' && (
                  <BadgeJumlah jumlah={jumlahAntrean} label="menunggu ditinjau atau dibalas" />
                )}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      {admin && <KartuNama admin={admin} onKeluar={onKeluar} onPilih={onPilih} />}
    </div>
  );
};

export default Sidebar;

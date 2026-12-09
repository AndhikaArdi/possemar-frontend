import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import Ikon from '@components/Ikon';
import KolomCari from '@components/KolomCari';
import Logo from '@components/Logo';
import Modal from '@components/Modal';
import { FILTER_KOSONG, bacaParamCari } from '@helpers/filterPencarian';
import { alamatMasuk } from '@helpers/tautan';
import Lonceng from './Lonceng';
import MenuAkun from './MenuAkun';
import MenuPonsel from './MenuPonsel';

const KELAS_TAUTAN =
  'flex min-h-11 items-center gap-1.5 rounded-tombol px-3.5 font-semibold hover:bg-krem ' +
  'aria-[current=page]:text-sogan aria-[current=page]:underline ' +
  'aria-[current=page]:decoration-emas aria-[current=page]:decoration-2 ' +
  'aria-[current=page]:underline-offset-8';

const Kerangka = () => (
  <span className="hidden h-[46px] w-[150px] animate-kedip rounded-full bg-kerangka lg:flex">
    <span className="sr-only">Memuat status masuk</span>
  </span>
);

const Navbar = ({
  sesi,
  tampilCari = true,
  notifikasi = [],
  keadaanNotifikasi = 'siap',
  onMuatUlangNotifikasi,
  jumlahNotifBelumDibaca = 0,
  onTandaiDibaca,
  onTandaiSemua,
  onKeluar,
}) => {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [cariPonsel, setCariPonsel] = useState(false);
  const login = sesi.status === 'login';

  // Di Halaman Hasil Pencarian kolom cari terisi dari alamat; kunci memasang ulang saat alamat berubah
  const diPencarian = pathname === '/cari';
  const kunciCari = diPencarian ? search : 'luar';
  const propsCari = {
    awal: diPencarian ? bacaParamCari(new URLSearchParams(search)) : FILTER_KOSONG,
    login,
    adaLokasi: Boolean(sesi.pengguna?.lokasi_tersimpan),
    onBukaKantor: (id) => {
      setCariPonsel(false);
      navigate(`/kantor-pos/${id}`);
    },
  };
  const cari = (alamat) => {
    setCariPonsel(false);
    navigate(alamat);
  };
  const keMasuk = alamatMasuk({ pathname, search });

  const bagian = new URLSearchParams(search).get('bagian');
  const tautanUtama = [
    { label: "Let's Review", ke: '/lets-review', aktif: pathname.startsWith('/lets-review') },
    {
      label: 'Peta Wilayah',
      ke: '/?bagian=peta-wilayah',
      aktif: pathname === '/' && bagian === 'peta-wilayah',
    },
    ...(login ? [{ label: 'Favorit', ke: '/profil/favorit', aktif: false, ikon: 'favorit' }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-garis bg-putih">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex min-h-18 max-w-isi items-center gap-3 px-4 text-15 sm:px-6 lg:gap-5"
      >
        <Link to="/" aria-label="PosSemar, ke Beranda" className="shrink-0 rounded-tombol">
          <span className="lg:hidden">
            <Logo ukuran="kecil" />
          </span>
          <span className="hidden lg:inline">
            <Logo />
          </span>
        </Link>

        <div
          inert={!tampilCari}
          aria-hidden={!tampilCari || undefined}
          className={`hidden min-w-0 transition-[opacity,translate] duration-200 lg:block ${login ? 'flex-[0_1_400px]' : 'flex-[0_1_460px]'} ${tampilCari ? 'opacity-100' : 'invisible -translate-y-1 opacity-0'}`}
        >
          <KolomCari key={kunciCari} {...propsCari} onCari={cari} />
        </div>

        <div className="ml-auto flex items-center gap-1">
          <div className="hidden items-center gap-1 lg:flex">
            {tautanUtama.map((t) => (
              <Link
                key={t.label}
                to={t.ke}
                aria-current={t.aktif ? 'page' : undefined}
                className={KELAS_TAUTAN}
              >
                {t.ikon && <Ikon nama={t.ikon} />}
                {t.label}
              </Link>
            ))}
          </div>

          {tampilCari && (
            <button
              type="button"
              aria-label="Cari kantor pos"
              aria-haspopup="dialog"
              onClick={() => setCariPonsel(true)}
              className="flex size-11 items-center justify-center rounded-full hover:bg-krem lg:hidden"
            >
              <Ikon nama="cari" ukuran={20} />
            </button>
          )}

          {sesi.status === 'memuat' && <Kerangka />}

          {login && (
            <>
              <Lonceng
                notifikasi={notifikasi}
                keadaan={keadaanNotifikasi}
                onMuatUlang={onMuatUlangNotifikasi}
                jumlahBelumDibaca={jumlahNotifBelumDibaca}
                onTandaiDibaca={onTandaiDibaca}
                onTandaiSemua={onTandaiSemua}
              />
              <div className="ml-1.5 hidden lg:block">
                <MenuAkun
                  pengguna={sesi.pengguna}
                  jumlahPesan={sesi.jumlahPesanBelumDibaca}
                  onKeluar={onKeluar}
                />
              </div>
            </>
          )}

          {sesi.status === 'tamu' && (
            <Link
              to={keMasuk}
              className="ml-1.5 hidden min-h-11 items-center rounded-full bg-sogan px-5 font-semibold text-putih hover:bg-sogan-tua lg:flex"
            >
              Masuk
            </Link>
          )}

          <div className="lg:hidden">
            <MenuPonsel
              tautanUtama={tautanUtama}
              login={login}
              jumlahPesan={sesi.jumlahPesanBelumDibaca}
              keMasuk={keMasuk}
              onKeluar={onKeluar}
            />
          </div>
        </div>
      </nav>
      <div aria-hidden="true" className="h-[3px] bg-emas" />

      <Modal
        terbuka={cariPonsel}
        onTutup={() => setCariPonsel(false)}
        judul="Cari kantor pos"
        tampilan="penuh"
      >
        <KolomCari key={kunciCari} {...propsCari} onCari={cari} filterSebaris otomatisFokus />
      </Modal>
    </header>
  );
};

export default Navbar;

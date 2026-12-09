import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import Ikon from '@components/Ikon';
import Logo from '@components/Logo';
import PitaBatik from '@components/PitaBatik';
import PolaKawung from '@components/PolaKawung';
import Tab from '@components/Tab';
import TombolGoogle from '@components/TombolGoogle';
import { pesanGalatAkun } from '@helpers/galatAkun';
import { namaHalamanAsal } from '@helpers/tautan';
import { useMasukGoogle } from '@hooks/data/akun';
import { useGulirSaatPindah } from '@hooks/useGulirSaatPindah';
import { tujuanSetelahMasukUser } from '@routes/penjaga';
import FormDaftar from './components/FormDaftar';
import FormMasuk from './components/FormMasuk';

const TAB = [
  { nilai: 'masuk', label: 'Masuk' },
  { nilai: 'daftar', label: 'Daftar' },
];

const MANFAAT = [
  ['bintang', 'Menulis rating dan ulasan', 'Satu ulasan per kantor pos, bisa diedit kapan saja.'],
  ['favorit', 'Menyimpan kantor pos favorit', 'Muncul di peta dan di halaman Profil.'],
  ['pesan', 'Mengirim laporan dan saran', 'Data yang salah, ulasan bermasalah, atau ide fitur.'],
  ['lonceng', 'Menerima balasan tim PosSemar', 'Lewat notifikasi dan Pesan diterima di akun Anda.'],
];

const PanelManfaat = () => (
  <section
    aria-labelledby="judul-manfaat"
    className="relative flex flex-col gap-7 overflow-hidden bg-gelap px-6 py-10 text-teks-terang md:px-14 lg:flex-[1_1_520px]"
  >
    <PolaKawung opasitas={0.1} />
    <Link to="/" aria-label="PosSemar, ke Beranda" className="relative hidden self-start lg:block">
      <Logo varian="gelap" />
    </Link>
    <div className="relative flex max-w-[460px] flex-col gap-4 lg:mt-10">
      <p className="text-13 font-bold tracking-[0.1em] text-emas-muda uppercase">Akun PosSemar</p>
      <h2
        id="judul-manfaat"
        className="font-judul text-28 leading-tight font-extrabold text-putih md:text-40"
      >
        Satu akun untuk ikut memperbaiki kantor pos di Semarang
      </h2>
      <p className="text-16 leading-relaxed text-teks-terang">
        Tanpa akun pun Anda tetap bisa mencari kantor pos dan membaca ulasan. Dengan akun, Anda
        bisa:
      </p>
      <ul className="flex flex-col gap-3">
        {MANFAAT.map(([ikon, judul, keterangan]) => (
          <li key={ikon} className="flex items-start gap-3 text-15 leading-normal">
            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-isian border border-garis-aktif bg-gelap-2 text-emas-muda">
              <Ikon nama={ikon} ukuran={16} />
            </span>
            <span>
              <strong className="text-putih">{judul}</strong>
              <br />
              <span className="text-14 text-teks-terang-2">{keterangan}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
    <p className="relative text-12 text-label-terang lg:mt-auto">
      Proyek magang untuk PT Pos Indonesia, Semarang.
    </p>
  </section>
);

// Masuk & Daftar: satu halaman, dua tab (/masuk dan /daftar). Berhasil → kembali ke ?kembali=
const Masuk = () => {
  const { pathname, search } = useLocation();
  const [cari] = useSearchParams();
  useGulirSaatPindah();
  const navigate = useNavigate();
  const google = useMasukGoogle();
  const [galatUmum, setGalatUmum] = useState(null);
  const mode = pathname === '/daftar' ? 'daftar' : 'masuk';
  const daftar = mode === 'daftar';
  const tujuan = tujuanSetelahMasukUser(cari);

  const gantiMode = (nilai) => {
    if (nilai === mode) return;
    setGalatUmum(null);
    navigate(`/${nilai}${search}`, { replace: true });
  };
  const selesai = () => navigate(tujuan, { replace: true });
  const masukGoogle = (idToken) => {
    setGalatUmum(null);
    google.mutate(
      { id_token: idToken },
      { onSuccess: selesai, onError: (g) => setGalatUmum(pesanGalatAkun(g)) },
    );
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row-reverse">
      <main
        id="konten"
        className="latar-titik flex flex-col items-center px-4 py-6 md:px-8 md:py-10 lg:flex-[1_1_560px]"
      >
        <div className="flex w-full max-w-[460px] items-center justify-between lg:max-w-none lg:justify-end">
          <Link to="/" aria-label="PosSemar, ke Beranda" className="lg:hidden">
            <Logo ukuran="kecil" />
          </Link>
          <Link
            to={tujuan}
            className="flex min-h-11 items-center gap-1.5 text-14 font-bold text-teks hover:text-sogan"
          >
            <Ikon nama="kembali" />
            Kembali
          </Link>
        </div>

        <section
          aria-labelledby="judul-akun"
          className="mt-6 flex w-full max-w-[460px] flex-col gap-[18px] overflow-hidden rounded-panel border border-garis bg-putih p-5 shadow-kartu md:p-7"
        >
          <PitaBatik className="-mx-5 -mt-5 h-2 md:-mx-7 md:-mt-7" />
          <h1 id="judul-akun" className="text-24 font-extrabold">
            {daftar ? 'Buat akun PosSemar' : 'Masuk ke PosSemar'}
          </h1>
          {tujuan !== '/' && (
            <p className="rounded-isian border border-emas-muda bg-kuning px-3 py-2.5 text-13 text-kuning-teks">
              Setelah {daftar ? 'mendaftar' : 'masuk'}, Anda kembali ke{' '}
              <strong>{namaHalamanAsal(tujuan)}</strong> untuk melanjutkan.
            </p>
          )}

          <Tab daftar={TAB} aktif={mode} onGanti={gantiMode} label="Masuk atau daftar">
            <div className="flex flex-col gap-[18px]">
              <TombolGoogle jenis={mode} onToken={masukGoogle} memproses={google.isPending} />
              <div aria-hidden="true" className="flex items-center gap-3 text-13 text-teks-2">
                <span className="h-px flex-1 bg-garis" />
                atau dengan email
                <span className="h-px flex-1 bg-garis" />
              </div>
              {galatUmum && (
                <p
                  role="alert"
                  className="rounded-isian border border-peringatan-garis bg-peringatan px-3.5 py-3 text-14 leading-normal text-peringatan-teks"
                >
                  {galatUmum}
                </p>
              )}
              {daftar ? (
                <FormDaftar onGalat={setGalatUmum} onBerhasil={selesai} />
              ) : (
                <FormMasuk onGalat={setGalatUmum} onBerhasil={selesai} />
              )}
              <p className="text-center text-14 text-teks-isi">
                {daftar ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
                <button
                  type="button"
                  onClick={() => gantiMode(daftar ? 'masuk' : 'daftar')}
                  className="px-0.5 py-1.5 font-bold text-sogan underline underline-offset-2 hover:text-sogan-tua"
                >
                  {daftar ? 'Masuk' : 'Daftar sekarang'}
                </button>
              </p>
            </div>
          </Tab>
        </section>
      </main>

      <PanelManfaat />
    </div>
  );
};

export default Masuk;

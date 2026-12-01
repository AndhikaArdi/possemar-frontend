import { Link } from 'react-router';
import Tombol from '@components/Tombol';
import { PENGGUNA_CONTOH } from '@apis/mock/dataContoh';
import { useNotifikasiTerbaru } from '@hooks/useNotifikasi';
import { aturSesiContoh, useSesi } from '@hooks/useSesi';
import { aturPeranContoh, useSesiAdmin } from '@hooks/useSesiAdmin';
import { LABEL_PERAN, PERAN } from '@data/menuAdmin';
import Footer from '@layouts/components/Footer';
import Navbar from '@layouts/components/Navbar';

const SESI_LOGIN = { status: 'login', pengguna: PENGGUNA_CONTOH, jumlahPesanBelumDibaca: 1 };
const SESI_TAMU = { status: 'tamu', pengguna: null, jumlahPesanBelumDibaca: 0 };
const kosong = () => {};

const Judul = ({ children }) => (
  <p className="mt-8 mb-2 text-13 font-bold text-teks-2">{children}</p>
);

const ContohTataLetak = () => {
  const sesi = useSesi();
  const sesiAdmin = useSesiAdmin();
  const notif = useNotifikasiTerbaru(true);

  return (
    <div className="latar-titik min-h-screen pb-10 [&_header]:static">
      <div className="mx-auto max-w-isi px-6 pt-8">
        <h1 className="font-judul text-28 font-extrabold">Contoh tata letak user (sementara)</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-kotak border border-garis bg-putih p-4">
          <span className="text-14">
            Sesi contoh di halaman asli: <strong>{sesi.status}</strong>
          </span>
          <Tombol ukuran="kecil" onClick={() => aturSesiContoh(sesi.status !== 'login')}>
            {sesi.status === 'login' ? 'Jadikan tamu' : 'Jadikan login'}
          </Tombol>
          <Link to="/" className="text-14 font-bold text-sogan underline">
            Buka Beranda
          </Link>
          <Link to="/profil" className="text-14 font-bold text-sogan underline">
            Buka Profil
          </Link>
          <span className="text-13 text-teks-2">
            Ponsel: perkecil jendela di bawah 1024 px (DevTools, mode perangkat).
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-kotak border border-garis bg-putih p-4">
          <span className="text-14">
            Peran admin contoh:{' '}
            <strong>{sesiAdmin.admin ? LABEL_PERAN[sesiAdmin.admin.peran] : 'keluar'}</strong>
          </span>
          {PERAN.map((p) => (
            <Tombol key={p} ukuran="kecil" varian="sekunder" onClick={() => aturPeranContoh(p)}>
              {LABEL_PERAN[p]}
            </Tombol>
          ))}
          <Link to="/dashboard-admin" className="text-14 font-bold text-sogan underline">
            Buka Dashboard Admin
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-isi px-6">
        <Judul>1. Tamu, Beranda, Hero masih terlihat</Judul>
      </div>
      <Navbar sesi={SESI_TAMU} tampilCari={false} onKeluar={kosong} />

      <div className="mx-auto max-w-isi px-6">
        <Judul>2. Tamu, Hero terlewati atau halaman lain</Judul>
      </div>
      <Navbar sesi={SESI_TAMU} onKeluar={kosong} />

      <div className="mx-auto max-w-isi px-6">
        <Judul>3-4. Login: klik foto + nama (menu akun) dan lonceng (panel notifikasi)</Judul>
      </div>
      <Navbar
        sesi={SESI_LOGIN}
        notifikasi={notif.notifikasi}
        jumlahNotifBelumDibaca={notif.jumlahBelumDibaca}
        onTandaiDibaca={notif.tandaiDibaca}
        onTandaiSemua={notif.tandaiSemuaDibaca}
        onKeluar={kosong}
      />

      <div className="mx-auto max-w-isi px-6">
        <Judul>Status login belum diketahui (kerangka)</Judul>
      </div>
      <Navbar sesi={{ status: 'memuat', pengguna: null }} onKeluar={kosong} />

      <div className="h-[420px]" />
      <Footer diperbaruiPada="2026-11-28T03:00:00Z" />
    </div>
  );
};

export default ContohTataLetak;

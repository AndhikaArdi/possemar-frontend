import { Link } from 'react-router';
import { AKUN_CONTOH } from '@apis/mock/db';
import { AKUN_ADMIN_CONTOH } from '@apis/mock/dbAdmin';
import Tombol from '@components/Tombol';
import { useMasukAdmin } from '@hooks/data/admin/akun';
import { useMasuk } from '@hooks/data/akun';
import { useNotifikasiTerbaru } from '@hooks/useNotifikasi';
import { useSesi } from '@hooks/useSesi';
import { useSesiAdmin } from '@hooks/useSesiAdmin';
import { LABEL_PERAN } from '@data/menuAdmin';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import Footer from '@layouts/components/Footer';
import Navbar from '@layouts/components/Navbar';

const SESI_TAMU = { status: 'tamu', pengguna: null, jumlahPesanBelumDibaca: 0 };
const kosong = () => {};

const Judul = ({ children }) => (
  <p className="mt-8 mb-2 text-13 font-bold text-teks-2">{children}</p>
);

const ContohTataLetak = () => {
  const sesi = useSesi();
  const sesiAdmin = useSesiAdmin();
  const notif = useNotifikasiTerbaru(sesi.status === 'login');
  const masuk = useMasuk();
  const masukAdmin = useMasukAdmin();

  return (
    <div className="latar-titik min-h-screen pb-10 [&_header]:static">
      <div className="mx-auto max-w-isi px-6 pt-8">
        <h1 className="font-judul text-28 font-extrabold">Contoh tata letak user (sementara)</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-kotak border border-garis bg-putih p-4">
          <span className="text-14">
            Sesi user: <strong>{sesi.status}</strong>
            {sesi.pengguna && ` (${sesi.pengguna.nama_tampilan})`}
          </span>
          {sesi.status === 'login' ? (
            <Tombol ukuran="kecil" onClick={() => sesi.keluar()}>
              Keluar
            </Tombol>
          ) : (
            <Tombol
              ukuran="kecil"
              memproses={masuk.isPending}
              onClick={() =>
                masuk.mutate({ email: AKUN_CONTOH.email, kata_sandi: AKUN_CONTOH.kataSandi })
              }
            >
              Masuk sebagai {AKUN_CONTOH.email}
            </Tombol>
          )}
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
            Sesi admin: <strong>{sesiAdmin.status}</strong>
            {sesiAdmin.admin && ` (${LABEL_PERAN[sesiAdmin.admin.peran]})`}
          </span>
          {sesiAdmin.status === 'tamu' ? (
            AKUN_ADMIN_CONTOH.map((a) => (
              <Tombol
                key={a.email}
                ukuran="kecil"
                varian="sekunder"
                memproses={masukAdmin.isPending && masukAdmin.variables?.email === a.email}
                onClick={() => masukAdmin.mutate({ email: a.email, kata_sandi: a.kataSandi })}
              >
                {a.email}
              </Tombol>
            ))
          ) : (
            <Tombol ukuran="kecil" varian="sekunder" onClick={() => sesiAdmin.keluar()}>
              Keluar admin
            </Tombol>
          )}
          <Link to="/dashboard-admin" className="text-14 font-bold text-sogan underline">
            Buka Dashboard Admin
          </Link>
          <Link to="/dashboard-admin/moderasi" className="text-14 font-bold text-sogan underline">
            Buka Moderasi
          </Link>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-kotak border border-garis bg-putih p-4">
          <span className="text-14">Notifikasi:</span>
          <Tombol ukuran="kecil" varian="sekunder" onClick={() => beritahu.berhasil('Disalin')}>
            Berhasil
          </Tombol>
          <Tombol
            ukuran="kecil"
            varian="sekunder"
            onClick={() => beritahu.info('Lokasi tersimpan diperbarui')}
          >
            Info
          </Tombol>
          <Tombol
            ukuran="kecil"
            varian="sekunder"
            onClick={() =>
              beritahu.galat({ pesan: 'Periksa koneksi internet Anda, lalu coba lagi.' })
            }
          >
            Galat
          </Tombol>
          <Tombol
            ukuran="kecil"
            varian="sekunder"
            onClick={async () => {
              const ya = await konfirmasi({
                judul: 'Hapus ulasan ini?',
                teks: 'Ulasan yang dihapus tidak bisa dikembalikan.',
                ya: 'Hapus',
                bahaya: true,
              });
              beritahu.info(ya ? 'Dipilih: Hapus' : 'Dipilih: Batal');
            }}
          >
            Konfirmasi
          </Tombol>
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
      {sesi.status === 'login' ? (
        <Navbar
          sesi={sesi}
          notifikasi={notif.notifikasi}
          jumlahNotifBelumDibaca={notif.jumlahBelumDibaca}
          onTandaiDibaca={notif.tandaiDibaca}
          onTandaiSemua={notif.tandaiSemuaDibaca}
          onKeluar={kosong}
        />
      ) : (
        <p className="mx-auto max-w-isi px-6 text-14 text-teks-2">
          Masuk dulu dengan tombol di atas untuk melihat keadaan ini.
        </p>
      )}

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

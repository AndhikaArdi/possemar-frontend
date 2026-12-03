import { Link, useLocation, useSearchParams } from 'react-router';
import KeadaanMuat from '@components/KeadaanMuat';
import { tujuanSetelahMasukUser } from '@routes/penjaga';

const MasukSementara = () => {
  const { pathname } = useLocation();
  const [cari] = useSearchParams();
  const kembali = tujuanSetelahMasukUser(cari);
  return (
    <main
      id="konten"
      className="latar-titik flex min-h-screen flex-col items-center justify-center gap-4 p-6"
    >
      <h1 className="text-28 font-extrabold">{pathname === '/daftar' ? 'Daftar' : 'Masuk'}</h1>
      <KeadaanMuat jenis="kosong" judul="Segera hadir" pesan="Halaman ini belum dibuat." />
      <Link to={kembali} className="text-15 font-bold text-sogan underline">
        Kembali
      </Link>
    </main>
  );
};

export default MasukSementara;

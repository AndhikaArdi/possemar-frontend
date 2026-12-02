import { Link, useSearchParams } from 'react-router';
import { tujuanSetelahMasukAdmin } from '@routes/penjaga';

const MasukAdminSementara = () => {
  const [cari] = useSearchParams();
  return (
    <main
      id="konten"
      className="flex min-h-screen flex-col items-center justify-center gap-3 bg-krem p-6 text-14 text-teks"
    >
      <h1 className="text-22 font-extrabold">Masuk Dashboard Admin</h1>
      <p className="text-teks-2">Halaman ini belum dibuat.</p>
      <p className="text-13 text-teks-2">
        Setelah masuk, Anda dibawa ke <code>{tujuanSetelahMasukAdmin(cari)}</code>.
      </p>
      <Link to="/" className="font-bold text-sogan underline">
        Ke Beranda
      </Link>
    </main>
  );
};

export default MasukAdminSementara;

import { Link } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';

const TidakDitemukanAdmin = () => (
  <HalamanAdmin eyebrow="Dashboard Admin" judul="Halaman tidak ditemukan">
    <section className="w-full max-w-[560px] rounded-kotak border border-garis bg-putih p-6">
      <p className="text-12 font-bold tracking-[0.08em] text-teks-2 uppercase">404</p>
      <p className="mt-2 text-14 text-teks-2">
        Alamat ini tidak ada di Dashboard Admin. Periksa alamatnya atau kembali ke Ringkasan.
      </p>
      <Link
        to="/dashboard-admin"
        className="mt-5 inline-flex h-11 items-center rounded-tombol bg-sogan px-5 text-14 font-bold text-putih no-underline hover:bg-sogan-tua"
      >
        Kembali ke Ringkasan
      </Link>
    </section>
  </HalamanAdmin>
);

export default TidakDitemukanAdmin;

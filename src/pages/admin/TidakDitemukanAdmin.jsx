import { Link } from 'react-router';

const TidakDitemukanAdmin = () => (
  <section className="mx-auto mt-10 w-full max-w-[560px] rounded-kotak border border-garis bg-putih p-8 text-center">
    <p className="text-12 font-bold tracking-[0.08em] text-teks-2 uppercase">404</p>
    <h1 className="mt-1 text-22 font-extrabold">Halaman tidak ditemukan</h1>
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
);

export default TidakDitemukanAdmin;

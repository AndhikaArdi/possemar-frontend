import { isRouteErrorResponse, Link, useLocation, useRouteError } from 'react-router';

const KELAS_TOMBOL =
  'inline-flex min-h-11 items-center rounded-full px-6 text-14 font-bold no-underline';

const GalatRute = () => {
  const galat = useRouteError();
  const { pathname } = useLocation();
  const diAdmin = pathname.startsWith('/dashboard-admin');
  const tidakAda = isRouteErrorResponse(galat) && galat.status === 404;

  if (import.meta.env.DEV && !tidakAda) {
    console.error(galat);
  }

  const kembali = diAdmin
    ? { ke: '/dashboard-admin', label: 'Kembali ke Ringkasan' }
    : { ke: '/', label: 'Kembali ke Beranda' };

  return (
    <main
      className={`flex min-h-screen items-center justify-center p-6 ${diAdmin ? 'bg-krem' : 'latar-titik'}`}
    >
      <div className="w-full max-w-[560px] rounded-kartu border border-garis bg-putih p-10 text-center shadow-kartu">
        <h1 className="text-22 font-extrabold">
          {tidakAda ? 'Halaman tidak ditemukan' : 'Terjadi kesalahan'}
        </h1>
        <p className="mt-2 text-15 text-teks-2">
          {tidakAda
            ? 'Halaman yang Anda cari belum tersedia atau tidak ada.'
            : 'Halaman ini gagal dimuat. Coba muat ulang halaman.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {!tidakAda && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={`${KELAS_TOMBOL} bg-sogan text-putih hover:bg-sogan-tua`}
            >
              Muat ulang
            </button>
          )}
          <Link
            to={kembali.ke}
            className={`${KELAS_TOMBOL} border border-garis-tombol bg-putih text-teks hover:bg-gading`}
          >
            {kembali.label}
          </Link>
        </div>
      </div>
    </main>
  );
};

export default GalatRute;

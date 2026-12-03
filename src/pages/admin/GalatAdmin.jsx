import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';

const ISI = {
  403: {
    judul: 'Halaman tidak tersedia',
    pesan: 'Halaman ini tidak tersedia untuk peran Anda.',
  },
  404: {
    judul: 'Halaman tidak ditemukan',
    pesan: 'Alamat ini tidak ada di Dashboard Admin. Periksa alamatnya atau kembali ke Ringkasan.',
  },
};

const GalatAdmin = () => {
  const galat = useRouteError();
  const status = isRouteErrorResponse(galat) ? galat.status : null;
  const isi = ISI[status] ?? {
    judul: 'Terjadi kesalahan',
    pesan: 'Halaman ini gagal dimuat. Coba muat ulang halaman.',
  };

  if (import.meta.env.DEV && !ISI[status]) {
    console.error(galat);
  }

  return (
    <HalamanAdmin eyebrow="Dashboard Admin" judul={isi.judul}>
      <section
        role="alert"
        className="w-full max-w-[560px] rounded-kotak border border-garis bg-putih p-6"
      >
        {status && (
          <p className="text-12 font-bold tracking-[0.08em] text-teks-2 uppercase">{status}</p>
        )}
        <p className="mt-2 text-14 text-teks-2">{isi.pesan}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {!ISI[status] && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex h-11 items-center rounded-tombol bg-sogan px-5 text-14 font-bold text-putih hover:bg-sogan-tua"
            >
              Muat ulang
            </button>
          )}
          <Link
            to="/dashboard-admin"
            className="inline-flex h-11 items-center rounded-tombol border border-garis-isian bg-putih px-5 text-14 font-bold text-teks no-underline hover:bg-gading"
          >
            Kembali ke Ringkasan
          </Link>
        </div>
      </section>
    </HalamanAdmin>
  );
};

export default GalatAdmin;

import { useMatches, useNavigate } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import Tombol from '@components/Tombol';
import { useSesiAdmin } from '@hooks/useSesiAdmin';

const HalamanSementaraAdmin = () => {
  const judul = useMatches().at(-1)?.handle?.judul ?? 'Dashboard Admin';
  const sesi = useSesiAdmin();
  const navigate = useNavigate();
  const wajibGanti = sesi.status === 'wajibGanti';

  const keluar = async () => {
    await sesi.keluar();
    navigate('/dashboard-admin/masuk');
  };

  return (
    <HalamanAdmin eyebrow="Dashboard Admin" judul={judul}>
      <section className="w-full max-w-[560px] rounded-kotak border border-garis bg-putih p-6">
        {wajibGanti ? (
          <>
            <p className="text-14 font-bold">Ganti kata sandi sementara Anda terlebih dahulu.</p>
            <p className="mt-1 text-14 text-teks-2">
              Halaman lain bisa dibuka setelah kata sandi diganti.
            </p>
            <Tombol varian="sekunder" className="mt-5" onClick={keluar}>
              Keluar
            </Tombol>
          </>
        ) : (
          <p className="text-14 text-teks-2">Halaman ini belum dibuat.</p>
        )}
      </section>
    </HalamanAdmin>
  );
};

export default HalamanSementaraAdmin;

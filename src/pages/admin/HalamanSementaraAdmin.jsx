import { useMatches } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';

// SEMENTARA: pengganti halaman admin yang belum dibuat; tiap halaman diganti di langkah 6.3–6.17
const HalamanSementaraAdmin = () => {
  const judul = useMatches().at(-1)?.handle?.judul ?? 'Dashboard Admin';
  return (
    <HalamanAdmin eyebrow="Dashboard Admin" judul={judul}>
      <section className="w-full max-w-[560px] rounded-kotak border border-garis bg-putih p-6">
        <p className="text-14 text-teks-2">Halaman ini belum dibuat.</p>
      </section>
    </HalamanAdmin>
  );
};

export default HalamanSementaraAdmin;

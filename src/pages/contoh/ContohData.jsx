import { useQueryClient } from '@tanstack/react-query';
import JudulBagian from '@components/JudulBagian';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { kunciQuery } from '@apis/kunciQuery';
import { useInfo, useKantor, useRingkasanKantor } from '@hooks/data/publik';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';

const Bagian = ({ judul, subjudul, children }) => (
  <section className="flex flex-col gap-4 rounded-kartu border border-garis bg-putih p-6">
    <JudulBagian judul={judul} subjudul={subjudul} />
    {children}
  </section>
);

const DaftarKantor = () => {
  const query = useRingkasanKantor();
  const keadaan = useKeadaanMuat(query, { kosong: (daftar) => daftar.length === 0 });
  if (keadaan !== 'siap') {
    return <KeadaanMuat jenis={keadaan} onCobaLagi={() => query.refetch()} />;
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="text-14 text-teks-2">{query.data.length} kantor pos tampil. Lima pertama:</p>
      <ul className="list-disc pl-5">
        {query.data.slice(0, 5).map((kantor) => (
          <li key={kantor.id}>{kantor.nama}</li>
        ))}
      </ul>
    </div>
  );
};

const InfoData = () => {
  const query = useInfo();
  const keadaan = useKeadaanMuat(query);
  if (keadaan !== 'siap') {
    return <KeadaanMuat jenis={keadaan} onCobaLagi={() => query.refetch()} />;
  }
  return (
    <p>
      <code>data_diperbarui_pada</code>: {query.data.data_diperbarui_pada ?? 'null'}
    </p>
  );
};

const KantorTidakAda = () => {
  const query = useKantor(999999);
  const keadaan = useKeadaanMuat(query);
  if (keadaan === 'siap') return <p>{query.data.nama}</p>;
  if (keadaan !== 'galat') return <KeadaanMuat jenis={keadaan} />;
  return (
    <KeadaanMuat
      jenis="galat"
      judul="Kantor pos tidak ditemukan"
      pesan={`${query.error.kode} (status ${query.error.status ?? '-'}), ${query.failureCount} kali gagal`}
      onCobaLagi={() => query.refetch()}
    />
  );
};

const ContohData = () => {
  const queryClient = useQueryClient();
  return (
    <main className="latar-titik min-h-screen p-6 text-15">
      <div className="mx-auto flex max-w-isi flex-col gap-8">
        <header className="flex flex-col gap-2">
          <p className="text-12 font-bold tracking-[0.08em] text-oker uppercase">
            SEMENTARA · Langkah 4.6
          </p>
          <h1 className="font-judul text-40 font-extrabold">Data lewat React Query</h1>
          <p className="max-w-[720px] text-14 text-teks-2">
            Coba mode MSW di alamat (sebelum tanda #): <code>?msw=lambat</code> jawaban 6 detik,
            pesan &quot;server sedang disiapkan&quot; muncul di detik ke-4; <code>?msw=gagal</code>{' '}
            halaman 502, dicoba ulang 2 kali lalu galat; <code>?msw=normal</code> kembali biasa.
          </p>
          <div>
            <Tombol
              varian="sekunder"
              onClick={() => queryClient.resetQueries({ queryKey: kunciQuery.publik.semua })}
            >
              Muat ulang dari awal
            </Tombol>
          </div>
        </header>

        <Bagian judul="Daftar kantor pos" subjudul="GET /kantor-pos/ringkasan (U-05)">
          <DaftarKantor />
        </Bagian>
        <Bagian judul="Info data" subjudul="GET /info (U-11)">
          <InfoData />
        </Bagian>
        <Bagian judul="Kantor pos yang tidak ada" subjudul="GET /kantor-pos/999999 (U-06) → 404">
          <KantorTidakAda />
        </Bagian>
      </div>
    </main>
  );
};

export default ContohData;

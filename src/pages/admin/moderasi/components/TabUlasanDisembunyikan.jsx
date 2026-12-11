import TabelData from '@admin/components/TabelData';
import KeadaanMuat from '@components/KeadaanMuat';
import MuatLagi from '@components/MuatLagi';
import { angka, waktuRelatif } from '@helpers/format';
import { useUlasanDisembunyikan } from '@hooks/data/admin/moderasi';
import KartuDiedit from './KartuDiedit';
import TombolMunculkan from './TombolMunculkan';

// Tab Ulasan Disembunyikan (2.4; A-45). Backend menaruh ulasan "perlu ditinjau" (diedit pemilik
// setelah disembunyikan) paling atas; di sini tampil sebagai kartu teks lama vs baru, sisanya di
// tabel. Jumlahnya = A-21 antrean.ulasan_diedit (badge menu). onRiwayat(id) membuka ulasan itu di
// Jelajah Ulasan (panel berisi riwayat moderasi).
const TabUlasanDisembunyikan = ({ onRiwayat }) => {
  const ulasan = useUlasanDisembunyikan({});
  const daftar = ulasan.data?.daftar ?? [];
  const perlu = daftar.filter((u) => u.perlu_tinjau);
  const lain = daftar.filter((u) => !u.perlu_tinjau);

  const kolom = [
    { kunci: 'kantor', judul: 'Kantor pos', utama: true, isi: (u) => u.kantor.nama },
    {
      kunci: 'ulasan',
      judul: 'Ulasan',
      kelas: 'max-w-[320px]',
      isi: (u) => (
        <span className="line-clamp-2">
          {u.teks ?? <em className="text-teks-2">(hanya bintang, tanpa teks)</em>}
        </span>
      ),
    },
    { kunci: 'alasan', judul: 'Alasan', isi: (u) => u.disembunyikan?.alasan ?? '–' },
    {
      kunci: 'oleh',
      judul: 'Oleh · kapan',
      kelas: 'text-13 text-teks-2',
      isi: (u) =>
        `${u.disembunyikan?.oleh?.nama ?? 'Admin'} · ${waktuRelatif(u.disembunyikan?.pada)}`,
    },
    { kunci: 'tindakan', judul: 'Tindakan', isi: (u) => <TombolMunculkan id={u.id} /> },
  ];

  if (ulasan.isError) return <KeadaanMuat jenis="galat" onCobaLagi={() => ulasan.refetch()} />;
  if (ulasan.isPending) return <KeadaanMuat jenis="memuat" />;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-13 text-teks-2">
        {angka(ulasan.data.meta?.jumlah_perlu_tinjau ?? perlu.length)} ulasan perlu ditinjau ·
        ulasan yang diedit pemilik setelah disembunyikan selalu di atas.
      </p>
      {perlu.map((u) => (
        <KartuDiedit key={u.id} u={u} onRiwayat={onRiwayat} />
      ))}
      <section
        aria-label="Ulasan disembunyikan"
        className="overflow-hidden rounded-kotak border border-garis bg-putih"
      >
        <TabelData
          judul="Ulasan disembunyikan"
          kolom={kolom}
          baris={lain}
          onPilihBaris={(u) => onRiwayat(u.id)}
          kosong="Tidak ada ulasan lain yang disembunyikan."
          catatan="Tekan nama kantor pos untuk membuka ulasan dan riwayat tindakannya di Jelajah Ulasan."
        />
        {ulasan.hasNextPage && (
          <div className="p-3.5">
            <MuatLagi
              adaLagi
              memuat={ulasan.isFetchingNextPage}
              onMuat={() => ulasan.fetchNextPage()}
              label="Muat ulasan berikutnya"
            />
          </div>
        )}
      </section>
    </div>
  );
};

export default TabUlasanDisembunyikan;

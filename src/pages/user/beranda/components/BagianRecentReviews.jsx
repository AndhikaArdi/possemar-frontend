import { useState } from 'react';
import JudulBagian from '@components/JudulBagian';
import KartuUlasan from '@components/KartuUlasan';
import KeadaanMuat from '@components/KeadaanMuat';
import MuatLagi from '@components/MuatLagi';
import { useUlasanTerbaruLanjutan } from '@hooks/data/publik';

const gabungTanpaGanda = (awal, lanjutan) => {
  const ada = new Set(awal.map((u) => u.id));
  return [...awal, ...lanjutan.filter((u) => !ada.has(u.id))];
};

// awal = ulasan_terbaru dari GET /beranda: {daftar, berikutnya}
const BagianRecentReviews = ({ awal }) => {
  const [dimulai, setDimulai] = useState(false);
  const lanjutan = useUlasanTerbaruLanjutan(awal.berikutnya, { enabled: dimulai });

  const daftar = gabungTanpaGanda(awal.daftar, lanjutan.data?.daftar ?? []);
  const adaLagi = dimulai
    ? lanjutan.isFetching || lanjutan.isError || lanjutan.hasNextPage
    : Boolean(awal.berikutnya);
  const gagal = dimulai && lanjutan.isError && !lanjutan.isFetching;

  const muat = () => {
    if (!dimulai) setDimulai(true);
    else if (!lanjutan.data) lanjutan.refetch();
    else lanjutan.fetchNextPage();
  };

  return (
    <section aria-labelledby="judul-recent-reviews" className="mt-2 flex flex-col gap-4">
      <JudulBagian
        id="judul-recent-reviews"
        judul="Recent Reviews"
        subjudul="Ulasan terbaru dari pengguna PosSemar dan Google Maps, semua kantor pos"
      />
      {daftar.length === 0 ? (
        <KeadaanMuat jenis="kosong" judul="Belum ada ulasan" />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {daftar.map((u) => (
            <li key={u.id} className="flex">
              <KartuUlasan ulasan={u} className="w-full" />
            </li>
          ))}
        </ul>
      )}
      <p className="sr-only" aria-live="polite">
        {dimulai ? `${daftar.length} ulasan ditampilkan` : ''}
      </p>
      {gagal && (
        <p role="alert" className="text-center text-14 text-peringatan-teks">
          Ulasan lain belum bisa dimuat. Coba lagi.
        </p>
      )}
      <MuatLagi
        adaLagi={adaLagi}
        memuat={lanjutan.isFetching}
        onMuat={muat}
        label="Muat ulasan lain"
      />
    </section>
  );
};

export default BagianRecentReviews;

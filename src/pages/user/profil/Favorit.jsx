import KartuLokasi from '@components/KartuLokasi';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { beritahu } from '@helpers/notifikasi';
import { useFavorit, useHapusFavorit } from '@hooks/data/saya';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';

// Menu Favorit: grid Kartu Lokasi, terbaru dulu. Kantor pos tersembunyi tetap tampil dengan
// catatan dan tetap bisa dihapus dari favorit.
const Favorit = () => {
  const query = useFavorit({ batas: 20 });
  const hapus = useHapusFavorit();
  const keadaan = useKeadaanMuat(query, { kosong: (d) => d.daftar.length === 0 });

  const hapusFavorit = (kantor) =>
    hapus.mutate(kantor.id, {
      onSuccess: () => {
        beritahu.berhasil('Dihapus dari favorit.');
        document.getElementById('judul-favorit')?.focus();
      },
    });

  return (
    <section aria-labelledby="judul-favorit" className="flex flex-col gap-5">
      <h1 id="judul-favorit" tabIndex={-1} className="text-28 font-extrabold focus:outline-none">
        Favorit
      </h1>

      {keadaan === 'siap' && (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {query.data.daftar.map((f) => (
            <li key={f.id} className="flex">
              <KartuLokasi
                kantor={f}
                tersedia={f.tersedia}
                className="w-full"
                aksi={
                  <Tombol
                    varian="sekunder"
                    onClick={() => hapusFavorit(f)}
                    memproses={hapus.isPending && hapus.variables === f.id}
                    ukuran="sedang"
                  >
                    Hapus dari favorit<span className="sr-only">: {f.nama}</span>
                  </Tombol>
                }
              />
            </li>
          ))}
        </ul>
      )}
      {keadaan === 'kosong' && (
        <KeadaanMuat
          jenis="kosong"
          judul="Belum ada favorit"
          pesan="Tekan tombol Favorit di halaman kantor pos untuk menyimpannya di sini."
          aksi={
            <Tombol varian="sekunder" ke="/cari">
              Cari kantor pos
            </Tombol>
          }
        />
      )}
      {(keadaan === 'memuat' || keadaan === 'disiapkan' || keadaan === 'galat') && (
        <KeadaanMuat jenis={keadaan} baris={6} onCobaLagi={() => query.refetch()} />
      )}
      {keadaan === 'siap' && query.hasNextPage && (
        <Tombol
          varian="sekunder"
          onClick={() => query.fetchNextPage()}
          memproses={query.isFetchingNextPage}
          className="self-center"
        >
          Muat favorit lain
        </Tombol>
      )}
    </section>
  );
};

export default Favorit;

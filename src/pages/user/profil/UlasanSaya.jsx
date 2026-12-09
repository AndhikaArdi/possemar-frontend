import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import Bintang from '@components/Bintang';
import FotoKantor from '@components/FotoKantor';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { tanggalPanjang } from '@helpers/format';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import { useHapusUlasan } from '@hooks/data/ulasan';
import { useUlasanSaya } from '@hooks/data/saya';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';

const CatatanSembunyi = ({ disembunyikan }) => (
  <div className="mt-1 rounded-tombol border border-peringatan-garis bg-peringatan px-2.5 py-2 text-13 leading-normal text-peringatan-teks">
    <strong>
      {disembunyikan.menunggu_tinjauan
        ? 'Disembunyikan oleh admin · menunggu tinjauan'
        : 'Disembunyikan oleh admin'}
    </strong>
    {disembunyikan.alasan && <> · Alasan: {disembunyikan.alasan}</>}
    <br />
    <span className="text-teks-2">
      {disembunyikan.menunggu_tinjauan
        ? 'Anda sudah mengedit ulasan ini. Ulasan tetap tersembunyi sampai admin meninjaunya.'
        : 'Anda boleh mengedit agar sesuai aturan. Hasil edit tetap tersembunyi sampai ditinjau admin.'}
    </span>
  </div>
);

// Satu baris: kantor pos, bintang, tanggal, jumlah foto, cuplikan, catatan, dan tombol.
// Kantor pos tersembunyi: Lihat dan Edit nonaktif, Hapus tetap aktif.
const BarisUlasan = ({ ulasan, onHapus, menghapus, disorot }) => {
  const { kantor } = ulasan;
  const keKantor = `/kantor-pos/${kantor.id}`;
  const namaUntukPembaca = <span className="sr-only">: {kantor.nama}</span>;

  return (
    <li
      id={`ulasan-saya-${ulasan.id}`}
      className={`flex scroll-mt-24 flex-wrap items-center gap-4 border-b border-garis-pemisah px-5 py-[18px] last:border-b-0 ${disorot ? 'bg-terpilih' : ''}`}
    >
      <FotoKantor src={null} className="size-14 shrink-0 rounded-isian" ukuranIkon={24} />
      <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1">
        <h2 className="text-16 font-bold">
          {kantor.tersedia ? (
            <Link
              to={`${keKantor}?ulasan=${ulasan.id}`}
              className="text-teks no-underline hover:text-sogan"
            >
              {kantor.nama}
            </Link>
          ) : (
            kantor.nama
          )}
        </h2>
        <p className="flex flex-wrap items-center gap-x-1.5 text-13 text-teks-2">
          <Bintang nilai={ulasan.rating} />
          <span aria-hidden="true">·</span>
          {tanggalPanjang(ulasan.tanggal_ulasan)}
          <span aria-hidden="true">·</span>
          {ulasan.jumlah_foto > 0 ? `${ulasan.jumlah_foto} foto` : 'tanpa foto'}
        </p>
        <p className="truncate text-14 text-teks-isi">
          {ulasan.teks || <span className="text-teks-2">(Tanpa teks)</span>}
        </p>
        {!kantor.tersedia && (
          <p className="text-13 font-semibold text-peringatan-teks">
            Kantor pos ini tidak tersedia lagi.
          </p>
        )}
        {ulasan.disembunyikan && <CatatanSembunyi disembunyikan={ulasan.disembunyikan} />}
      </div>
      <div className="flex gap-1.5">
        {kantor.tersedia ? (
          <>
            <Tombol varian="sekunder" ke={`${keKantor}?ulasan=${ulasan.id}`} ukuran="sedang">
              Lihat{namaUntukPembaca}
            </Tombol>
            <Tombol varian="sekunder" ke={`${keKantor}?tulis=1`} ukuran="sedang">
              Edit{namaUntukPembaca}
            </Tombol>
          </>
        ) : (
          <>
            <Tombol varian="sekunder" disabled ukuran="sedang">
              Lihat{namaUntukPembaca}
            </Tombol>
            <Tombol varian="sekunder" disabled ukuran="sedang">
              Edit{namaUntukPembaca}
            </Tombol>
          </>
        )}
        <Tombol
          varian="garisBahaya"
          ukuran="sedang"
          onClick={() => onHapus(ulasan)}
          memproses={menghapus}
        >
          Hapus{namaUntukPembaca}
        </Tombol>
      </div>
    </li>
  );
};

// Menu Ulasan saya: daftar ulasan milik user (termasuk yang disembunyikan admin).
// ?ulasan=<id> (dari notifikasi) menyorot baris itu bila ada di halaman pertama.
const UlasanSaya = () => {
  const [cari] = useSearchParams();
  const sorot = Number(cari.get('ulasan')) || null;
  const query = useUlasanSaya({ batas: 20 });
  const hapus = useHapusUlasan();
  const keadaan = useKeadaanMuat(query, { kosong: (d) => d.daftar.length === 0 });

  useEffect(() => {
    if (keadaan !== 'siap' || !sorot) return;
    document.getElementById(`ulasan-saya-${sorot}`)?.scrollIntoView?.({ block: 'center' });
  }, [keadaan, sorot]);

  const hapusUlasan = async (ulasan) => {
    const ya = await konfirmasi({
      judul: 'Hapus ulasan?',
      teks: `Ulasanmu untuk ${ulasan.kantor.nama} beserta fotonya dihapus permanen.`,
      ya: 'Hapus',
      bahaya: true,
    });
    if (!ya) return;
    hapus.mutate(ulasan.id, {
      onSuccess: () => {
        beritahu.berhasil('Ulasan dihapus.');
        document.getElementById('judul-ulasan-saya')?.focus();
      },
    });
  };

  return (
    <section aria-labelledby="judul-ulasan-saya" className="flex flex-col gap-5">
      <div>
        <h1
          id="judul-ulasan-saya"
          tabIndex={-1}
          className="mb-1.5 text-28 font-extrabold focus:outline-none"
        >
          Ulasan saya
        </h1>
        <p className="text-14 text-teks-2">
          Satu ulasan per kantor pos. Ulasan bisa diedit atau dihapus.
        </p>
      </div>

      {keadaan === 'siap' && (
        <ul className="overflow-hidden rounded-kartu border border-garis bg-putih">
          {query.data.daftar.map((u) => (
            <BarisUlasan
              key={u.id}
              ulasan={u}
              onHapus={hapusUlasan}
              menghapus={hapus.isPending && hapus.variables === u.id}
              disorot={u.id === sorot}
            />
          ))}
        </ul>
      )}
      {keadaan === 'kosong' && (
        <KeadaanMuat
          jenis="kosong"
          judul="Belum ada ulasan"
          pesan="Ulasan yang kamu tulis di halaman kantor pos akan tampil di sini."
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
          Muat ulasan lain
        </Tombol>
      )}
    </section>
  );
};

export default UlasanSaya;

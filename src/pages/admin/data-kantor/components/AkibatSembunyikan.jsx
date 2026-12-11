import { angka } from '@helpers/format';

// Akibat menyembunyikan kantor pos (3; kanvas), dengan jumlah ulasan dan favorit dari A-60
const AkibatSembunyikan = ({ kantor }) => (
  <div className="flex flex-col gap-2 text-13 leading-normal text-teks-isi">
    <ul className="list-disc pl-5">
      <li>
        Tidak tampil lagi di sisi user (Beranda, Pencarian, peta, Detail Lokasi, Let’s Review,
        ranking).
      </li>
      <li>
        <strong>{angka(kantor.jumlah_ulasan)} ulasan</strong> tetap tersimpan tetapi tidak dihitung
        di statistik.
      </li>
      <li>
        <strong>{angka(kantor.jumlah_favorit)} user</strong> memfavoritkannya; kantor pos hilang
        dari daftar favorit mereka.
      </li>
      <li>Target scraping otomatis dinonaktifkan; user tidak bisa menulis ulasan baru.</li>
    </ul>
    <p className="text-12 text-teks-2">
      Bisa dimunculkan kembali kapan saja; target tidak otomatis aktif lagi.
    </p>
  </div>
);

export default AkibatSembunyikan;

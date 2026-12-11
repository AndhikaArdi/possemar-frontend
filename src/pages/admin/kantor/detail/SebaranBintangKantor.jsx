import { teksNilai } from '@helpers/angkaAdmin';
import { angka, desimal } from '@helpers/format';

const BINTANG = [5, 4, 3, 2, 1];
const WARNA_BATANG = '#8a7a66'; // kanvas: batang sebaran bintang (abu cokelat, bukan warna sentimen)

// Sebaran bintang 1–5 periode ini + pembanding skor Google (aturan 4 no. 1: selalu berlabel
// "angka Google, semua ulasan"; rating utama tetap dari ulasan tersimpan)
const SebaranBintangKantor = ({ sebaran, rating, google }) => {
  const maks = Math.max(1, ...BINTANG.map((b) => sebaran[b] ?? 0));
  const teksRating = teksNilai(rating.nilai, 'rating', rating.n);
  return (
    <section
      aria-labelledby="judul-bintang"
      className="flex flex-col gap-2 rounded-kotak border border-garis bg-putih p-5"
    >
      <h2 id="judul-bintang" className="mb-1 text-17 font-extrabold">
        Sebaran bintang
      </h2>
      <ul className="flex flex-col gap-1.5">
        {BINTANG.map((b) => {
          const n = sebaran[b] ?? 0;
          return (
            <li
              key={b}
              className="grid grid-cols-[2.5rem_minmax(0,1fr)_3rem] items-center gap-2.5 text-13"
            >
              <span>
                {b}★<span className="sr-only"> bintang</span>
              </span>
              <span
                aria-hidden="true"
                className="h-2.5 overflow-hidden rounded-[3px] bg-garis-pemisah"
              >
                <span
                  className="block h-full"
                  style={{ width: `${(n / maks) * 100}%`, backgroundColor: WARNA_BATANG }}
                />
              </span>
              <span className="text-right tabular-nums">{angka(n)}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-1 text-13 text-teks-isi">
        Rata-rata periode ini <strong>{teksRating ?? 'data kurang'}</strong> · skor Google{' '}
        <strong>{google.skor === null ? '–' : desimal(google.skor, 1)}</strong>{' '}
        <span className="text-teks-2">
          (angka Google, semua ulasan
          {google.jumlah_ulasan ? `: ${angka(google.jumlah_ulasan)}` : ''})
        </span>
      </p>
    </section>
  );
};

export default SebaranBintangKantor;

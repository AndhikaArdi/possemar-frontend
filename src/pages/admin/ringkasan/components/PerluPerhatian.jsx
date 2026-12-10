import { labelPendekAspek } from '@data/aspek';
import { angka } from '@helpers/format';

const keterangan = (p) =>
  [
    p.perubahan !== null && p.perubahan < 0 && `turun ${angka(Math.abs(p.perubahan))} poin`,
    `${angka(p.n)} sebutan`,
  ]
    .filter(Boolean)
    .join(' · ');

// "Perlu perhatian" (2 no. 4): maks. 8 pasangan wilayah × aspek dari server, dengan "Lihat ulasan"
// (Jelajah Ulasan berfilter) dan tautan ke Peta Wilayah
const PerluPerhatian = ({ daftar, onLihatUlasan, onPetaWilayah }) => (
  <section
    aria-labelledby="judul-perlu-perhatian"
    className="min-w-0 flex-[2_1_360px] rounded-kotak border border-garis bg-putih p-5"
  >
    <h2 id="judul-perlu-perhatian" className="text-17 font-extrabold">
      Perlu perhatian
    </h2>
    <p className="mt-1 mb-3 text-13 text-teks-2">
      Skor di bawah 40 atau turun 15 poin, minimal 5 sebutan.
    </p>
    {daftar.length === 0 ? (
      <p className="text-14 text-teks-2">Tidak ada yang perlu perhatian di periode ini.</p>
    ) : (
      <ol>
        {daftar.map((p) => (
          <li
            key={`${p.jenis}-${p.id}-${p.aspek}`}
            className="flex items-center gap-3 border-t border-garis-pemisah py-2.5"
          >
            <span
              aria-label={`skor ${angka(p.skor)}`}
              className="flex h-8 w-[46px] shrink-0 items-center justify-center rounded-tombol bg-peringatan text-15 font-extrabold text-peringatan-teks-2"
            >
              {angka(p.skor)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-14 font-bold">
                {p.jenis === 'kecamatan' ? `Kec. ${p.nama}` : p.nama}
              </span>
              <span className="text-13 text-teks-2">
                {labelPendekAspek(p.aspek)} · {keterangan(p)}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onLihatUlasan(p)}
              className="shrink-0 py-2 text-13 font-bold text-sogan"
            >
              Lihat ulasan
            </button>
          </li>
        ))}
      </ol>
    )}
    <button type="button" onClick={onPetaWilayah} className="mt-2 text-14 font-bold text-sogan">
      Buka Peta Wilayah →
    </button>
  </section>
);

export default PerluPerhatian;

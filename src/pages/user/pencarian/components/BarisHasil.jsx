import { Link } from 'react-router';
import Bintang from '@components/Bintang';
import FotoKantor from '@components/FotoKantor';
import SkorAspek from '@components/SkorAspek';
import { cariAspek } from '@data/aspek';
import { cariKecamatan } from '@data/kecamatan';
import { adaKoordinat } from '@helpers/filterPencarian';
import { statusBuka } from '@helpers/statusBuka';

// Satu baris hasil: nomor (sama dengan pin), nama, alamat, rating, skor aspek, status buka, foto
const BarisHasil = ({ kantor, nomor, aspek, tersorot, dariPencarian, onSorot, className = '' }) => {
  const kecamatan = cariKecamatan(kantor.kecamatan_id);
  const lokasi =
    [kantor.alamat, kecamatan && `Kec. ${kecamatan.nama}`].filter(Boolean).join(' · ') ||
    'Kecamatan belum diketahui';
  const skor = aspek ? (kantor.aspek?.find((a) => a.aspek === aspek)?.skor ?? null) : undefined;
  const buka = statusBuka(kantor.jam_operasional);
  const sorot = () => onSorot?.(kantor.id);

  return (
    <article
      onMouseEnter={sorot}
      onClick={sorot}
      className={`flex gap-3.5 px-5 py-4 ${tersorot ? 'bg-terpilih' : 'bg-putih hover:bg-gading'} ${className}`}
    >
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gelap text-13 font-bold text-putih ring-2 ring-emas-muda"
      >
        {nomor}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="text-16 leading-snug font-bold">
          <Link
            to={`/kantor-pos/${kantor.id}`}
            state={{ dariPencarian }}
            onFocus={sorot}
            className="text-teks no-underline hover:text-sogan hover:underline"
          >
            {kantor.nama}
          </Link>
        </h3>
        <p className="text-13 text-teks-2">{lokasi}</p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-13">
          {kantor.rating_rata === null ? (
            <span className="text-teks-2">Belum ada rating</span>
          ) : (
            <Bintang nilai={kantor.rating_rata} jumlah={kantor.jumlah_ulasan} ringkas />
          )}
          {skor !== undefined && <SkorAspek skor={skor} awalan={cariAspek(aspek).labelPendek} />}
          {buka.teks && (
            <span className={buka.buka ? 'font-semibold text-buka' : 'text-teks-2'}>
              {buka.teks}
            </span>
          )}
        </div>
        {!adaKoordinat(kantor) && (
          <p className="text-12 text-teks-2 italic">Lokasinya belum ada di peta</p>
        )}
      </div>
      <FotoKantor
        src={kantor.foto_url}
        ukuranIkon={28}
        className="size-16 shrink-0 rounded-isian sm:size-[84px]"
      />
    </article>
  );
};

export default BarisHasil;

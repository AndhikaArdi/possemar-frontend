import Bintang from '@components/Bintang';
import { waktuRelatif } from '@helpers/format';
import ChipAspek from './ChipAspek';

const LABEL_SUMBER = { google_maps: 'Google', web: 'Web' };

// Satu ulasan di halaman analisis (Ringkasan "Ulasan negatif terbaru", contoh ulasan Analisis
// per Aspek dan detail kantor pos). Tanpa nama penulis (bentuk_respons_admin.md 2.7).
// ulasan: {id, kantor: {nama}, sumber?, rating?, teks, tanggal_ulasan, aspek: [{aspek, sentimen}]}
// varian 'baris' = daftar bergaris pemisah; 'kotak' = kotak gading di grid.
const KartuUlasanAdmin = ({ ulasan, varian = 'baris', tampilAspek = true, aksi }) => {
  const sumber = LABEL_SUMBER[ulasan.sumber];
  return (
    <article
      className={`flex flex-col gap-1.5 ${varian === 'kotak' ? 'rounded-isian border border-garis bg-gading p-4' : 'border-t border-garis-pemisah py-3.5 first:border-t-0'}`}
    >
      <p className="flex flex-wrap items-center gap-x-1.5 text-13 text-teks-2">
        <span className="text-14 font-bold text-teks">{ulasan.kantor.nama}</span>
        {sumber && <span>· {sumber}</span>}
        {ulasan.rating !== null && ulasan.rating !== undefined && (
          <span className="text-13">
            <Bintang nilai={ulasan.rating} />
          </span>
        )}
        <span>
          · <time dateTime={ulasan.tanggal_ulasan}>{waktuRelatif(ulasan.tanggal_ulasan)}</time>
        </span>
      </p>
      <p className="text-15 text-teks-isi">{ulasan.teks}</p>
      {tampilAspek && ulasan.aspek?.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Label aspek">
          {ulasan.aspek.map((a) => (
            <li key={a.aspek}>
              <ChipAspek aspek={a.aspek} sentimen={a.sentimen} />
            </li>
          ))}
        </ul>
      )}
      {aksi}
    </article>
  );
};

export default KartuUlasanAdmin;

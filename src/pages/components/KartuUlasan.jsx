import { useState } from 'react';
import { Link } from 'react-router';
import { alamatFoto, urlFoto } from '@helpers/avatar';
import { waktuRelatif } from '@helpers/format';
import Bintang from './Bintang';
import FotoOrang from './FotoOrang';
import Lencana from './Lencana';
import PitaBatik from './PitaBatik';

const LABEL_SUMBER = { web: 'Web', google_maps: 'Google' };

// tandaiMilik: nama penulis diberi "(kamu)" bila ulasan milik user yang login
const Penulis = ({ ulasan, tandaiMilik = false }) => {
  const { penulis } = ulasan;
  return (
    <div className="flex items-center gap-2.5">
      <FotoOrang
        src={urlFoto(penulis.foto, { kecil: true })}
        nama={penulis.nama}
        id={penulis.foto.indeks_warna}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-15 leading-snug font-bold">
          {penulis.nama}
          {tandaiMilik && ulasan.saya?.milik_saya && ' (kamu)'}
        </p>
        <p className="text-13 leading-snug text-teks-2 first-letter:uppercase">
          <time dateTime={ulasan.tanggal_ulasan}>{waktuRelatif(ulasan.tanggal_ulasan)}</time>
        </p>
      </div>
      <Lencana bentuk="kotak">{LABEL_SUMBER[ulasan.sumber] ?? ulasan.sumber}</Lencana>
    </div>
  );
};

// Foto 72 px; klik membuka ukuran penuh di tab baru. Gagal dimuat → kotak pengganti
const FotoUlasan = ({ foto, nomor, jumlah }) => {
  const [gagal, setGagal] = useState(false);
  if (gagal)
    return <span aria-hidden="true" className="block size-[72px] rounded-isian bg-pengganti" />;
  return (
    <a
      href={alamatFoto(foto.url)}
      target="_blank"
      rel="noopener noreferrer"
      className="block size-[72px] overflow-hidden rounded-isian bg-pengganti"
    >
      <img
        src={alamatFoto(foto.url_kecil ?? foto.url)}
        alt={`Foto ulasan ${nomor} dari ${jumlah} (membuka tab baru)`}
        loading="lazy"
        onError={() => setGagal(true)}
        className="size-full object-cover"
      />
    </a>
  );
};

// Versi lengkap (Detail Lokasi): teks utuh, foto, label "Disembunyikan oleh admin" untuk pemilik,
// dan slot `aksi` (Membantu, Laporkan). Ulasan yang dibuka lewat ?ulasan= disorot.
const KartuLengkap = ({ ulasan, aksi }) => {
  const { disembunyikan, disorot } = ulasan;
  let latar = 'border-t border-garis-pemisah pt-[18px]';
  if (disorot) latar = 'bg-terpilih p-4';
  else if (disembunyikan) latar = 'bg-gading p-4';

  return (
    <article
      id={`ulasan-${ulasan.id}`}
      tabIndex={-1}
      className={`flex scroll-mt-24 flex-col gap-2.5 rounded-isian focus:outline-none ${latar}`}
    >
      {disorot && <p className="sr-only">Ulasan yang Anda buka</p>}
      <Penulis ulasan={ulasan} tandaiMilik />
      {disembunyikan && (
        <div className="rounded-isian border border-peringatan-garis bg-peringatan px-3 py-2.5 text-13 text-peringatan-teks">
          <strong>Disembunyikan oleh admin</strong> · hanya kamu yang melihat ulasan ini.
          {disembunyikan.alasan && ` Alasan: ${disembunyikan.alasan}`}
          {disembunyikan.menunggu_tinjauan && (
            <span className="mt-1 block font-semibold">Menunggu tinjauan admin</span>
          )}
        </div>
      )}
      {ulasan.rating !== null && <Bintang nilai={ulasan.rating} />}
      {ulasan.teks && (
        <p className="text-15 leading-normal wrap-break-word whitespace-pre-line">{ulasan.teks}</p>
      )}
      {ulasan.foto.length > 0 && (
        <ul aria-label="Foto ulasan" className="flex flex-wrap gap-2">
          {ulasan.foto.map((f, i) => (
            <li key={f.url}>
              <FotoUlasan foto={f} nomor={i + 1} jumlah={ulasan.foto.length} />
            </li>
          ))}
        </ul>
      )}
      {aksi}
    </article>
  );
};

// varian "ringkas" (Recent Reviews): cuplikan 3 baris, seluruh kartu menuju ulasan itu di
// Detail Lokasi. varian "lengkap": lihat KartuLengkap.
const KartuUlasan = ({ ulasan, varian = 'ringkas', aksi = null, className = '' }) => {
  if (varian === 'lengkap') return <KartuLengkap ulasan={ulasan} aksi={aksi} />;
  const { penulis, kantor } = ulasan;

  return (
    <article
      className={`relative flex flex-col gap-3 overflow-hidden rounded-kartu border border-garis bg-putih p-[18px] transition-shadow hover:shadow-kartu has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-sogan ${className}`}
    >
      <PitaBatik className="-mx-[18px] -mt-[18px] -mb-0.5" />
      <Penulis ulasan={ulasan} />
      {ulasan.rating !== null && <Bintang nilai={ulasan.rating} />}
      <p className="line-clamp-3 text-15 leading-normal wrap-break-word whitespace-pre-line">
        {ulasan.teks}
      </p>
      <p className="mt-auto text-13">
        <Link
          to={`/kantor-pos/${kantor.id}?ulasan=${ulasan.id}`}
          aria-label={`Lihat ulasan ${penulis.nama} di ${kantor.nama}`}
          className="text-teks-2 no-underline after:absolute after:inset-0 focus-visible:outline-none"
        >
          {kantor.nama}
        </Link>
      </p>
    </article>
  );
};

export default KartuUlasan;

import { Link, useLocation, useParams } from 'react-router';
import BatangSkor from '@components/BatangSkor';
import Bintang from '@components/Bintang';
import JudulBagian from '@components/JudulBagian';
import KeadaanMuat from '@components/KeadaanMuat';
import { cariAspek } from '@data/aspek';
import { BATAS_MINIMAL_ULASAN } from '@data/batas';
import { angka, desimal } from '@helpers/format';
import { tujuanKembali } from '@helpers/tautan';
import { useKantor } from '@hooks/data/publik';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';
import { useSesiUserStore } from '@stores/sesiUser';
import TidakDitemukan from '@user/TidakDitemukan';
import KepalaLokasi from './components/KepalaLokasi';
import SampingLokasi from './components/SampingLokasi';

const KARTU = 'rounded-panel border border-garis bg-putih';
const BINTANG = [5, 4, 3, 2, 1];

const RatingUmum = ({ kantor }) => {
  const sebaran = kantor.sebaran_bintang ?? {};
  const total = BINTANG.reduce((jml, b) => jml + (sebaran[b] ?? 0), 0);
  return (
    <section aria-labelledby="judul-rating" className={`${KARTU} flex flex-wrap gap-8 p-6`}>
      <div className="flex flex-[0_0_180px] flex-col gap-1.5">
        <JudulBagian id="judul-rating" judul="Rating umum" ukuran="kecil" />
        {kantor.rating_rata === null ? (
          <p className="text-15 font-semibold text-teks-2">Belum ada rating</p>
        ) : (
          <>
            <p className="text-52 font-extrabold">{desimal(kantor.rating_rata)}</p>
            <Bintang nilai={kantor.rating_rata} />
          </>
        )}
        <p className="text-13 text-teks-2">
          Dari {angka(kantor.jumlah_ulasan)} ulasan tersimpan (Google + web)
        </p>
      </div>
      <ul
        aria-label="Sebaran bintang"
        className="flex flex-[1_1_280px] flex-col justify-center gap-2"
      >
        {BINTANG.map((b) => {
          const n = sebaran[b] ?? 0;
          return (
            <li key={b} className="flex items-center gap-2.5 text-13">
              <span aria-hidden="true" className="w-[18px]">
                {b}★
              </span>
              <span
                aria-hidden="true"
                className="h-2.5 flex-1 overflow-hidden rounded-full bg-garis-pemisah"
              >
                <span
                  className="block h-full bg-bintang"
                  style={{ width: `${total ? (n / total) * 100 : 0}%` }}
                />
              </span>
              <span aria-hidden="true" className="w-10 text-right text-teks-2">
                {angka(n)}
              </span>
              <span className="sr-only">
                {b} bintang: {angka(n)} ulasan
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

const SkorPerAspek = ({ kantor }) => (
  <section aria-labelledby="judul-aspek" className={`${KARTU} p-6`}>
    <JudulBagian
      id="judul-aspek"
      judul="Skor per aspek"
      ukuran="kecil"
      aksi={
        <Link
          to="/cara-skor"
          className="text-13 font-semibold text-sogan underline underline-offset-2 hover:text-sogan-tua"
        >
          Cara skor dihitung
        </Link>
      }
    />
    <ul className="mt-4 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
      {kantor.aspek.map((a) => (
        <li key={a.aspek}>
          <BatangSkor
            label={cariAspek(a.aspek)?.label ?? a.aspek}
            skor={a.skor}
            keterangan={
              a.skor === null
                ? `Data kurang (di bawah ${BATAS_MINIMAL_ULASAN} ulasan)`
                : `Dibahas ${angka(a.jumlah)} ulasan`
            }
          />
        </li>
      ))}
    </ul>
  </section>
);

const Isi = ({ kantor, login, dariPencarian }) => {
  // "Tulis ulasan" menggulir ke Bagian Ulasan dan memindah fokus ke sana
  const keUlasan = () => {
    const bagian = document.getElementById('ulasan');
    if (!bagian) return;
    const tenang = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    bagian.scrollIntoView({ block: 'start', behavior: tenang ? 'auto' : 'smooth' });
    bagian.focus({ preventScroll: true });
  };

  return (
    <>
      {dariPencarian && (
        <Link
          to={dariPencarian}
          className="self-start text-14 font-semibold text-sogan hover:text-sogan-tua hover:underline"
        >
          ← Kembali ke hasil pencarian
        </Link>
      )}
      <div className={dariPencarian ? 'mt-4' : ''}>
        <KepalaLokasi kantor={kantor} login={login} onTulisUlasan={keUlasan} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="lg:col-start-1">
          <RatingUmum kantor={kantor} />
        </div>
        <div className="lg:col-start-1">
          <SkorPerAspek kantor={kantor} />
        </div>
        <SampingLokasi kantor={kantor} className="lg:col-start-2 lg:row-span-3 lg:row-start-1" />
        {/* SEMENTARA: isi Bagian Ulasan (daftar, form) menyusul */}
        <section
          id="ulasan"
          tabIndex={-1}
          aria-labelledby="judul-ulasan"
          className={`${KARTU} scroll-mt-24 p-6 focus:outline-none lg:col-start-1`}
        >
          <JudulBagian id="judul-ulasan" judul="Ulasan" ukuran="kecil" />
          <p className="mt-3 text-14 text-teks-2">Daftar ulasan sedang disiapkan.</p>
        </section>
      </div>
    </>
  );
};

const ID_SAH = /^[1-9]\d*$/;

const DetailLokasi = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const login = useSesiUserStore((s) => s.status) === 'login';
  const idSah = ID_SAH.test(id ?? '');
  const query = useKantor(idSah ? Number(id) : null);
  const keadaan = useKeadaanMuat(query);

  // Tombol kembali hanya bila datang dari Hasil Pencarian
  const dariPencarian = state?.dariPencarian
    ? tujuanKembali(state.dariPencarian, { awalan: '/cari', cadangan: null })
    : null;

  const kodeGalat = query.data === undefined ? query.error?.kode : undefined;
  if (!idSah || kodeGalat === 'TIDAK_DITEMUKAN') {
    return (
      <TidakDitemukan
        judul="Kantor pos tidak ditemukan"
        pesan="Alamat ini tidak menunjuk ke kantor pos mana pun."
        tautanCari
      />
    );
  }
  if (kodeGalat === 'TIDAK_TERSEDIA') {
    return (
      <TidakDitemukan
        judul="Kantor pos ini tidak tersedia lagi"
        pesan="Kantor pos ini sudah tidak ditampilkan di PosSemar."
        tautanCari
      />
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-isi flex-col px-4 pt-6 pb-12 md:px-6">
      {keadaan === 'siap' && (
        <Isi kantor={query.data} login={login} dariPencarian={dariPencarian} />
      )}
      {keadaan === 'memuat' && (
        <div className={`${KARTU} p-6`}>
          <KeadaanMuat jenis="memuat" baris={8} />
        </div>
      )}
      {(keadaan === 'disiapkan' || keadaan === 'galat') && (
        <KeadaanMuat jenis={keadaan} onCobaLagi={() => query.refetch()} />
      )}
    </div>
  );
};

export default DetailLokasi;

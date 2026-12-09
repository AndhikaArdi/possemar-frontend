import { Link } from 'react-router';
import JudulBagian from '@components/JudulBagian';
import KartuLokasi from '@components/KartuLokasi';
import KeadaanMuat from '@components/KeadaanMuat';
import { ASPEK } from '@data/aspek';
import { useBeranda } from '@hooks/data/publik';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';
import { useSesiUserStore } from '@stores/sesiUser';
import BagianPetaWilayah from './components/BagianPetaWilayah';
import BagianRecentReviews from './components/BagianRecentReviews';
import Hero from './components/Hero';

const MIN_KARTU_PER_BAGIAN = 3;
const SESI_BELUM_DIKETAHUI = ['awal', 'memuat'];

// Deretan geser ke samping; di ponsel sampai ke tepi layar
const KELAS_DERETAN =
  '-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:scroll-px-0 md:px-0';

const KartuKerangka = () => (
  <div className="flex w-[236px] shrink-0 flex-col overflow-hidden rounded-kartu border border-garis bg-putih">
    <div className="h-[132px] animate-kedip bg-kerangka-2" />
    <div className="flex flex-col gap-2.5 p-3.5">
      <div className="h-3.5 w-3/4 animate-kedip rounded-lencana bg-kerangka" />
      <div className="h-3 w-1/2 animate-kedip rounded-lencana bg-kerangka-2" />
      <div className="h-5 w-2/5 animate-kedip rounded-lencana bg-skor" />
    </div>
  </div>
);

const KerangkaBagian = () => (
  <div aria-hidden="true" className="flex flex-col gap-4">
    <div className="h-6 w-80 max-w-full animate-kedip rounded-tombol bg-kerangka" />
    <div className="-mx-4 flex gap-4 overflow-hidden px-4 md:mx-0 md:px-0">
      {Array.from({ length: 6 }, (_, i) => (
        <KartuKerangka key={i} />
      ))}
    </div>
  </div>
);

const KeadaanBeranda = ({ keadaan, onCobaLagi }) => {
  if (keadaan === 'galat') return <KeadaanMuat jenis="galat" onCobaLagi={onCobaLagi} />;
  return (
    <div className="flex flex-col gap-12">
      {keadaan === 'disiapkan' ? (
        <KeadaanMuat jenis="disiapkan" />
      ) : (
        <span role="status" className="sr-only">
          Memuat…
        </span>
      )}
      <KerangkaBagian />
      <KerangkaBagian />
    </div>
  );
};

const BagianTerbaikAspek = ({ aspek, daftar }) => (
  <section aria-labelledby={`terbaik-${aspek.kode}`} className="flex flex-col gap-4">
    <JudulBagian
      id={`terbaik-${aspek.kode}`}
      judul={aspek.judulTerbaik}
      subjudul={`Diurutkan menurut skor aspek ${aspek.label}`}
      aksi={
        <Link
          to={`/terbaik/${aspek.kode}`}
          className="py-2.5 text-15 font-bold text-sogan no-underline hover:text-sogan-tua"
        >
          Lihat lebih banyak<span className="sr-only">: {aspek.judulTerbaik}</span>{' '}
          <span aria-hidden="true">→</span>
        </Link>
      }
    />
    <ul className={KELAS_DERETAN}>
      {daftar.map((k) => (
        <li key={k.id} className="flex w-[236px] shrink-0 snap-start">
          <KartuLokasi kantor={k} className="w-full" />
        </li>
      ))}
    </ul>
  </section>
);

const DaftarTerbaik = ({ terbaikPerAspek }) => {
  const perAspek = new Map(terbaikPerAspek.map((b) => [b.aspek, b.kantor_pos]));
  const bagian = ASPEK.map((aspek) => ({ aspek, daftar: perAspek.get(aspek.kode) ?? [] })).filter(
    (b) => b.daftar.length >= MIN_KARTU_PER_BAGIAN,
  );

  if (bagian.length === 0) {
    return (
      <KeadaanMuat
        jenis="kosong"
        judul="Belum ada kantor pos dengan ulasan yang cukup untuk diurutkan"
      />
    );
  }
  return bagian.map((b) => <BagianTerbaikAspek key={b.aspek.kode} {...b} />);
};

const Beranda = () => {
  const query = useBeranda();
  const keadaan = useKeadaanMuat(query);
  const statusSesi = useSesiUserStore((s) => s.status);
  const kecamatanTersimpan = useSesiUserStore(
    (s) => s.pengguna?.lokasi_tersimpan?.kecamatan_id ?? null,
  );

  const data = query.data;
  const kecamatanCepat = SESI_BELUM_DIKETAHUI.includes(statusSesi)
    ? null
    : (kecamatanTersimpan ?? data?.kecamatan_terbanyak?.kecamatan_id ?? null);

  return (
    <div className="mx-auto flex w-full max-w-isi flex-col gap-12 px-4 pt-6 md:px-6 md:pt-8">
      <Hero kecamatanId={kecamatanCepat} />
      {keadaan === 'siap' ? (
        <>
          <DaftarTerbaik terbaikPerAspek={data.terbaik_per_aspek} />
          <BagianRecentReviews awal={data.ulasan_terbaru} />
          <BagianPetaWilayah />
        </>
      ) : (
        <KeadaanBeranda keadaan={keadaan} onCobaLagi={() => query.refetch()} />
      )}
    </div>
  );
};

export default Beranda;

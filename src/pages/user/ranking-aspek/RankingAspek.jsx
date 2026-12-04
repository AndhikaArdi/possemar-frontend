import { Link, useParams, useSearchParams } from 'react-router';
import BarisLokasi from '@components/BarisLokasi';
import KeadaanMuat from '@components/KeadaanMuat';
import KolomPilihan from '@components/KolomPilihan';
import MuatLagi from '@components/MuatLagi';
import PilihanSegmen from '@components/PilihanSegmen';
import { cariAspek } from '@data/aspek';
import { BATAS_MINIMAL_ULASAN } from '@data/batas';
import { KECAMATAN, cariKecamatan } from '@data/kecamatan';
import { angka } from '@helpers/format';
import { useRanking } from '@hooks/data/publik';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';
import TidakDitemukan from '@user/TidakDitemukan';

const URUTAN = [
  { nilai: 'terbaik', label: 'Terbaik' },
  { nilai: 'terburuk', label: 'Terburuk' },
];
const PILIHAN_KECAMATAN = [
  { nilai: '', label: 'Semua kecamatan' },
  ...KECAMATAN.map((k) => ({ nilai: String(k.id), label: `Kec. ${k.nama}` })),
];
const RINGKAS_URUT = {
  terbaik: 'urut skor tertinggi; "Data kurang" selalu di bawah',
  terburuk: 'urut skor terendah; "Data kurang" tetap di bawah',
};

// Nilai di alamat yang tidak dikenal dianggap bawaan
const bacaPengaturan = (params) => ({
  urut: params.get('urut') === 'terburuk' ? 'terburuk' : 'terbaik',
  kecamatan: cariKecamatan(params.get('kecamatan')),
});

const BarisKerangka = () => (
  <div aria-hidden="true" className="flex items-center gap-4 px-5 py-4">
    <div className="size-9 shrink-0 animate-kedip rounded-full bg-kerangka" />
    <div className="h-16 w-[84px] shrink-0 animate-kedip rounded-isian bg-kerangka-2" />
    <div className="flex flex-1 flex-col gap-2">
      <div className="h-3.5 w-1/2 animate-kedip rounded-lencana bg-kerangka" />
      <div className="h-3 w-1/3 animate-kedip rounded-lencana bg-kerangka-2" />
    </div>
  </div>
);

const IsiDaftar = ({ query, keadaan, kecamatan, urut }) => {
  if (keadaan === 'galat') {
    return (
      <div className="p-5">
        <KeadaanMuat jenis="galat" onCobaLagi={() => query.refetch()} />
      </div>
    );
  }
  if (keadaan === 'memuat' || keadaan === 'disiapkan') {
    return (
      <>
        {keadaan === 'disiapkan' ? (
          <div className="p-5">
            <KeadaanMuat jenis="disiapkan" />
          </div>
        ) : (
          <span role="status" className="sr-only">
            Memuat daftar…
          </span>
        )}
        <div className="divide-y divide-garis-pemisah">
          {Array.from({ length: 6 }, (_, i) => (
            <BarisKerangka key={i} />
          ))}
        </div>
      </>
    );
  }

  const { daftar, meta } = query.data;
  const di = kecamatan ? ` di Kec. ${kecamatan.nama}` : '';
  return (
    <>
      <p
        aria-live="polite"
        className="border-b border-garis-pemisah px-5 py-3.5 text-14 text-teks-2"
      >
        {angka(meta?.jumlah_total ?? daftar.length)} kantor pos{di} · {RINGKAS_URUT[urut]}
      </p>
      {keadaan === 'kosong' ? (
        <div className="p-5">
          <KeadaanMuat jenis="kosong" judul={`Belum ada kantor pos${di}`} />
        </div>
      ) : (
        <ol className="divide-y divide-garis-pemisah">
          {daftar.map((k, i) => (
            <li key={k.id}>
              <BarisLokasi kantor={k} nomor={i + 1} />
            </li>
          ))}
        </ol>
      )}
      {query.isFetchNextPageError && (
        <p role="alert" className="px-5 pt-4 text-center text-14 text-peringatan-teks">
          Daftar lanjutan belum bisa dimuat. Coba lagi.
        </p>
      )}
      {query.hasNextPage && (
        <div className="border-t border-garis-pemisah px-5 py-4">
          <MuatLagi
            adaLagi
            memuat={query.isFetchingNextPage}
            onMuat={() => query.fetchNextPage()}
          />
        </div>
      )}
    </>
  );
};

const RankingAspek = () => {
  const { aspek: kode } = useParams();
  const aspek = cariAspek(kode);
  const [params, setParams] = useSearchParams();
  const { urut, kecamatan } = bacaPengaturan(params);
  const query = useRanking(aspek?.kode, { urut, kecamatan: kecamatan?.id });
  const keadaan = useKeadaanMuat(query, { kosong: (d) => d.daftar.length === 0 });

  if (!aspek) return <TidakDitemukan />;

  // Nilai bawaan dihapus dari alamat agar tautannya tetap pendek
  const atur = (ubahan) =>
    setParams(
      (lama) => {
        const baru = new URLSearchParams(lama);
        for (const [kunci, nilai] of Object.entries(ubahan)) {
          if (!nilai || (kunci === 'urut' && nilai === 'terbaik')) baru.delete(kunci);
          else baru.set(kunci, nilai);
        }
        return baru;
      },
      { replace: true },
    );

  return (
    <div className="mx-auto flex w-full max-w-isi flex-col px-4 pt-6 pb-12 md:px-6 md:pt-8">
      <nav aria-label="Jejak halaman" className="text-14 text-teks-2">
        <Link to="/" className="font-semibold text-teks-2 hover:text-sogan">
          Beranda
        </Link>{' '}
        <span aria-hidden="true">›</span> <span aria-current="page">Ranking aspek</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <div className="flex max-w-[720px] flex-col gap-1.5">
          <span className="self-start rounded-lencana border-2 border-dashed border-emas bg-skor px-2 py-0.5 text-12 font-bold text-skor-teks">
            {aspek.label}
          </span>
          <h1 className="font-judul text-28 font-extrabold md:text-40">{aspek.judulTerbaik}</h1>
          <p className="text-15 leading-normal text-teks-2">
            Semua kantor pos Kota Semarang diurutkan menurut skor aspek {aspek.label.toLowerCase()}.
            Kantor pos dengan kurang dari {BATAS_MINIMAL_ULASAN} ulasan yang membahas aspek ini
            ditaruh paling bawah dengan label &quot;Data kurang&quot;.
          </p>
        </div>
        <div
          role="group"
          aria-label="Pengaturan daftar"
          className="flex flex-wrap items-end gap-2.5"
        >
          <PilihanSegmen
            label="Urutan"
            pilihan={URUTAN}
            nilai={urut}
            onPilih={(nilai) => atur({ urut: nilai })}
          />
          <KolomPilihan
            label="Kecamatan"
            gayaLabel="filter"
            pilihan={PILIHAN_KECAMATAN}
            value={kecamatan ? String(kecamatan.id) : ''}
            onChange={(e) => atur({ kecamatan: e.target.value })}
            className="min-w-[220px]"
          />
        </div>
      </div>

      <section
        aria-labelledby="judul-daftar-ranking"
        className="mt-6 overflow-hidden rounded-kartu border border-garis bg-putih"
      >
        <h2 id="judul-daftar-ranking" className="sr-only">
          Daftar ranking
        </h2>
        <IsiDaftar query={query} keadaan={keadaan} kecamatan={kecamatan} urut={urut} />
      </section>
    </div>
  );
};

export default RankingAspek;

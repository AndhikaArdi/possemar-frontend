import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import BatangSkor from '@components/BatangSkor';
import JudulBagian from '@components/JudulBagian';
import KeadaanMuat from '@components/KeadaanMuat';
import KolomPilihan from '@components/KolomPilihan';
import PetaLeaflet from '@components/PetaLeaflet';
import { ASPEK, cariAspek } from '@data/aspek';
import { BATAS_MINIMAL_ULASAN } from '@data/batas';
import { KECAMATAN, cariKecamatan, cariKecamatanKode } from '@data/kecamatan';
import { angka, desimal } from '@helpers/format';
import { warnaSkalaUser } from '@helpers/warnaPeta';
import { useStatistikWilayah } from '@hooks/data/publik';
import { useHampirTerlihat } from '@hooks/useHampirTerlihat';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';
import { useSesiUserStore } from '@stores/sesiUser';

const RATING = 'rating';
const PILIHAN_UKURAN = [
  { nilai: RATING, label: 'Rating umum' },
  ...ASPEK.map((a) => ({ nilai: a.kode, label: a.label })),
];
const PILIHAN_WILAYAH = KECAMATAN.map((k) => ({ nilai: k.kode, label: `Kec. ${k.nama}` }));
const KELAS_TINGGI_PETA = 'h-[360px] sm:h-[440px] lg:h-[520px]';

const nilaiUkuran = (wilayah, ukuran) =>
  ukuran === RATING
    ? wilayah.rating_rata
    : (wilayah.aspek.find((a) => a.aspek === ukuran)?.skor ?? null);

// Ulasan terbanyak yang lolos batas minimal; seri -> kode terkecil
const kodeTerbanyak = (daftar) =>
  daftar
    .filter((w) => w.jumlah_ulasan >= BATAS_MINIMAL_ULASAN)
    .sort((a, b) => b.jumlah_ulasan - a.jumlah_ulasan || a.kode.localeCompare(b.kode))[0]?.kode ??
  null;

const Legenda = ({ ukuran, min, maks }) => {
  const rating = ukuran === RATING;
  const tulis = rating ? desimal : angka;
  const adaAngka = Number.isFinite(min);
  return (
    <div className="pointer-events-none absolute bottom-4 left-4 z-10 flex flex-col gap-1.5 rounded-kotak bg-putih px-3 py-2.5 text-12 shadow-peta">
      <span className="font-bold">
        Warna = {rating ? 'rating umum' : `skor ${cariAspek(ukuran).labelPendek}`}
      </span>
      <span className="flex items-center gap-1.5">
        rendah{adaAngka && ` ${tulis(min)}`}
        <span
          aria-hidden="true"
          className="h-2.5 w-[90px] rounded-lencana bg-linear-to-r from-peta-terang to-sogan"
        />
        {adaAngka && `${tulis(maks)} `}tinggi
      </span>
      <span className="flex items-center gap-1.5 text-teks-2">
        <span
          aria-hidden="true"
          className="size-3 shrink-0 rounded-[3px] border border-garis bg-[repeating-linear-gradient(45deg,var(--color-garis)_0_2px,var(--color-krem)_2px_4px)]"
        />
        Bergaris = data kurang (di bawah {BATAS_MINIMAL_ULASAN} ulasan)
      </span>
    </div>
  );
};

const PanelWilayah = ({ wilayah, ukuran, onPilih, onUkuran }) => {
  const kecamatan = cariKecamatanKode(wilayah.kode);
  return (
    <aside
      aria-label="Rincian wilayah"
      className="flex flex-col gap-3.5 border-t border-garis p-[22px] lg:w-[400px] lg:shrink-0 lg:border-t-0 lg:border-l"
    >
      <div className="flex flex-wrap gap-2.5">
        <KolomPilihan
          label="Wilayah"
          gayaLabel="filter"
          pilihan={PILIHAN_WILAYAH}
          value={wilayah.kode}
          onChange={(e) => onPilih(e.target.value)}
          className="flex-[1_1_140px]"
        />
        <KolomPilihan
          label="Warnai menurut"
          gayaLabel="filter"
          pilihan={PILIHAN_UKURAN}
          value={ukuran}
          onChange={(e) => onUkuran(e.target.value)}
          className="flex-[1_1_140px]"
        />
      </div>
      <div aria-live="polite" className="rounded-dialog border border-garis p-3.5">
        <h3 className="text-17 font-extrabold">Kec. {kecamatan.nama}</h3>
        <p className="text-13 text-teks-2">
          {angka(wilayah.jumlah_kantor)} kantor pos · {angka(wilayah.jumlah_ulasan)} ulasan
        </p>
        {wilayah.rating_rata === null ? (
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
            <span className="text-22 font-extrabold text-teks-2">Data kurang</span>
            <span className="text-13 text-teks-2">
              rating tampil setelah {BATAS_MINIMAL_ULASAN} ulasan
            </span>
          </p>
        ) : (
          <p className="mt-1.5 flex items-baseline gap-2">
            <span className="text-34 font-extrabold">{desimal(wilayah.rating_rata)}</span>
            <span className="text-13 text-teks-2">rating rata-rata wilayah</span>
          </p>
        )}
      </div>
      <div className="flex flex-col gap-2.5">
        {ASPEK.map((a) => (
          <BatangSkor
            key={a.kode}
            label={a.labelPendek}
            skor={wilayah.aspek.find((s) => s.aspek === a.kode)?.skor ?? null}
            netral
            sebaris
            teksKosong="Data kurang"
          />
        ))}
      </div>
      <Link
        to={`/cari?kecamatan=${kecamatan.id}`}
        className="mt-auto inline-flex min-h-12 items-center justify-center rounded-full bg-sogan px-5 text-15 font-bold text-putih no-underline hover:bg-sogan-tua"
      >
        Lihat kantor pos di wilayah ini
      </Link>
    </aside>
  );
};

const BagianPetaWilayah = () => {
  const refBagian = useRef(null);
  const [params] = useSearchParams();
  const lokasi = useLocation();
  const fokus = params.get('bagian') === 'peta-wilayah';
  const terlihat = useHampirTerlihat(refBagian, fokus);
  const query = useStatistikWilayah(undefined, { enabled: terlihat });
  const keadaan = useKeadaanMuat(query);
  const kecamatanTersimpan = useSesiUserStore(
    (s) => s.pengguna?.lokasi_tersimpan?.kecamatan_id ?? null,
  );
  const [ukuran, setUkuran] = useState(RATING);
  // Pilihan user berlaku sampai alamat berubah (mis. menu "Peta Wilayah" diklik lagi)
  const [pilihan, setPilihan] = useState({ kunci: lokasi.key, kode: null });

  useEffect(() => {
    if (!fokus) return;
    const tenang = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    refBagian.current?.scrollIntoView?.({ behavior: tenang ? 'auto' : 'smooth', block: 'start' });
  }, [fokus, lokasi.key]);

  const data = query.data ?? [];
  const terpilih =
    (pilihan.kunci === lokasi.key ? pilihan.kode : null) ??
    cariKecamatan(params.get('kecamatan'))?.kode ??
    cariKecamatan(kecamatanTersimpan)?.kode ??
    kodeTerbanyak(data) ??
    KECAMATAN[0].kode;
  const pilih = (kode) => setPilihan({ kunci: lokasi.key, kode });

  const nilai = new Map(data.map((w) => [w.kode, nilaiUkuran(w, ukuran)]));
  const ada = [...nilai.values()].filter((v) => v !== null);
  const min = Math.min(...ada);
  const maks = Math.max(...ada);
  const wilayah = data.find((w) => w.kode === terpilih);

  return (
    <section
      ref={refBagian}
      id="peta-wilayah"
      aria-labelledby="judul-peta-wilayah"
      className="mt-2 flex scroll-mt-24 flex-col gap-4"
    >
      <JudulBagian
        id="judul-peta-wilayah"
        judul="Peta Wilayah"
        subjudul="Bandingkan rating dan skor aspek antarkecamatan di Kota Semarang"
      />
      {keadaan === 'galat' && <KeadaanMuat jenis="galat" onCobaLagi={() => query.refetch()} />}
      {keadaan === 'disiapkan' && <KeadaanMuat jenis="disiapkan" />}
      {keadaan === 'siap' && wilayah ? (
        <div className="flex flex-col overflow-hidden rounded-panel border border-garis bg-putih lg:flex-row">
          <div className="relative min-w-0 flex-1">
            <PetaLeaflet
              warna={(kode) => warnaSkalaUser(nilai.get(kode) ?? null, min, maks)}
              terpilih={terpilih}
              onPilih={pilih}
              className={KELAS_TINGGI_PETA}
            />
            <Legenda ukuran={ukuran} min={min} maks={maks} />
          </div>
          <PanelWilayah wilayah={wilayah} ukuran={ukuran} onPilih={pilih} onUkuran={setUkuran} />
        </div>
      ) : (
        keadaan !== 'galat' && (
          <div
            aria-hidden="true"
            className={`animate-kedip rounded-panel border border-garis bg-kerangka-2 ${KELAS_TINGGI_PETA}`}
          />
        )
      )}
    </section>
  );
};

export default BagianPetaWilayah;

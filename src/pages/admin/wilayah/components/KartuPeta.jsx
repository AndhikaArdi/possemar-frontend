import { CircleMarker, Pane, Tooltip } from 'react-leaflet';
import ChipPilihan from '@components/ChipPilihan';
import KolomPilihan from '@components/KolomPilihan';
import PetaLeaflet from '@components/PetaLeaflet';
import { ASPEK, labelPendekAspek } from '@data/aspek';
import { BATAS_MINIMAL_ULASAN } from '@data/batas';
import { TEKS_DATA_KURANG, adaData } from '@helpers/angkaAdmin';
import { angka } from '@helpers/format';
import { WARNA_DATA, warnaSkorData } from '@helpers/warnaData';
import { UKURAN, nilaiUkuran, namaUkuran, teksUkuran, warnaUkuran } from '@helpers/wilayahAdmin';

const PANE_PIN = 'pin-kantor';
const Z_PANE_PIN = 610;

const PANE_TOOLTIP_PIN = 'tooltip-pin';
const Z_PANE_TOOLTIP_PIN = 660;

const PILIHAN_ASPEK = ASPEK.map((a) => ({ nilai: a.kode, label: a.labelPendek }));
const KURANG =
  'bg-[repeating-linear-gradient(45deg,var(--color-garis)_0_2px,var(--color-krem)_2px_4px)]';

const GRADASI = {
  skor: [WARNA_DATA.ujungNegatif, WARNA_DATA.tengah, WARNA_DATA.positif],
  negatif: [WARNA_DATA.tengah, WARNA_DATA.negatif],
  jumlah: [WARNA_DATA.tengah, WARNA_DATA.jumlah],
};

// Legenda menyebut ukuran dan arahnya (aturan 5 no. 3)
const Legenda = ({ ukuran, maksJumlah, pin, aspek }) => {
  const jenis = ukuran === 'negatif' || ukuran === 'jumlah' ? ukuran : 'skor';
  const ujung = {
    skor:
      ukuran === 'rating'
        ? ['Rating 1', 'Rating 5 (lebih baik)']
        : ['Skor rendah', 'Skor tinggi (lebih baik)'],
    negatif: ['0%', '60% atau lebih · lebih tinggi = lebih buruk'],
    jumlah: ['0', `${angka(maksJumlah)} ulasan · lebih banyak`],
  }[jenis];
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-12 text-teks-isi">
      <span className="flex items-center gap-2">
        {ujung[0]}
        <span
          aria-hidden="true"
          className="h-3 w-48 rounded-[3px]"
          style={{ backgroundImage: `linear-gradient(90deg, ${GRADASI[jenis].join(', ')})` }}
        />
        {ujung[1]}
      </span>
      <span className="flex items-center gap-1.5">
        <span aria-hidden="true" className={`h-3 w-4 rounded-[3px] ${KURANG}`} />
        {TEKS_DATA_KURANG} (&lt; {BATAS_MINIMAL_ULASAN})
      </span>
      {pin && (
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-3 rounded-full border-2 border-putih bg-sogan shadow"
          />
          Kantor pos (warna = skor {labelPendekAspek(aspek).toLowerCase()})
        </span>
      )}
    </div>
  );
};

const Pin = ({ k, aspek }) => {
  const s = k.skor_aspek;
  const ada = s && adaData(s.skor, s.n);
  return (
    <CircleMarker
      center={[k.lat, k.lng]}
      pane={PANE_PIN}
      radius={6}
      bubblingMouseEvents={false}
      className="pin-kantor"
      pathOptions={{
        color: '#ffffff',
        weight: 2,
        fillColor: ada ? warnaSkorData(s.skor) : WARNA_DATA.netral,
        fillOpacity: 1,
        dashArray: ada ? undefined : '2 2',
      }}
    >
      <Tooltip direction="top" pane={PANE_TOOLTIP_PIN}>
        {k.nama} · {labelPendekAspek(aspek)}{' '}
        {ada ? `${angka(s.skor)} (${angka(s.n)} sebutan)` : TEKS_DATA_KURANG}
      </Tooltip>
    </CircleMarker>
  );
};

// Kartu peta (fitur_admin_peta_wilayah.md 2.1): pilihan ukuran (PA-04), peta kecamatan berwarna
// dengan angka di bawah nama, legenda, pin kantor pos (mati bawaan), catatan kantor tanpa kecamatan
const KartuPeta = ({
  kecamatan,
  kantor,
  ukuran,
  aspek,
  terpilihKode,
  pin,
  bolehKantorPos,
  onUkuran,
  onAspek,
  onPilihKode,
  onPin,
  onKeKantorPos,
}) => {
  const perKode = new Map(kecamatan.map((k) => [k.kode, k]));
  const maksJumlah = Math.max(0, ...kecamatan.map((k) => k.jumlah_ulasan));
  const nilai = (kode) => {
    const k = perKode.get(kode);
    return k ? nilaiUkuran(k, ukuran, aspek) : null;
  };
  const tanpaKecamatan = kantor.filter((k) => k.kecamatan_id === null).length;
  const pinTampil = pin ? kantor.filter((k) => k.kecamatan_id !== null && k.lat !== null) : [];

  return (
    <section
      aria-labelledby="judul-peta-wilayah"
      className="flex min-w-0 flex-[3_1_520px] flex-col gap-3.5 rounded-kotak border border-garis bg-putih p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="judul-peta-wilayah" className="text-17 font-extrabold">
          Warnai peta menurut
        </h2>
        <div role="group" aria-label="Ukuran warna peta" className="flex flex-wrap gap-1.5">
          {UKURAN.map((u) => (
            <ChipPilihan
              key={u.nilai}
              terpilih={ukuran === u.nilai}
              onClick={() => onUkuran(u.nilai)}
            >
              {u.label}
            </ChipPilihan>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <KolomPilihan
          label="Aspek"
          gayaLabel="samping"
          pilihan={PILIHAN_ASPEK}
          value={aspek}
          onChange={(e) => onAspek(e.target.value)}
          keterangan={ukuran === 'aspek' ? undefined : 'Dipakai panel, pin, dan heatmap'}
        />
        <label className="flex items-center gap-2 text-14 font-semibold">
          <input
            type="checkbox"
            checked={pin}
            onChange={(e) => onPin(e.target.checked)}
            className="size-4 accent-sogan"
          />
          Tampilkan kantor pos
        </label>
      </div>
      <PetaLeaflet
        label={`Peta kecamatan diwarnai menurut ${namaUkuran(ukuran, aspek)}`}
        warna={(kode) => warnaUkuran(nilai(kode), ukuran, maksJumlah)}
        labelNilai={(kode) => teksUkuran(nilai(kode), ukuran)}
        terpilih={terpilihKode}
        onPilih={onPilihKode}
        className="h-[360px] overflow-hidden rounded-isian sm:h-[460px]"
      >
        <Pane name={PANE_TOOLTIP_PIN} style={{ zIndex: Z_PANE_TOOLTIP_PIN }} />
        <Pane name={PANE_PIN} style={{ zIndex: Z_PANE_PIN }}>
          {pinTampil.map((k) => (
            <Pin key={k.id} k={k} aspek={aspek} />
          ))}
        </Pane>
      </PetaLeaflet>
      <Legenda ukuran={ukuran} maksJumlah={maksJumlah} pin={pin} aspek={aspek} />
      {tanpaKecamatan > 0 && (
        <p className="text-13 text-teks-2">
          {angka(tanpaKecamatan)} kantor pos belum punya kecamatan dan tidak ikut dihitung.{' '}
          {bolehKantorPos && (
            <button
              type="button"
              onClick={onKeKantorPos}
              className="font-bold text-sogan underline"
            >
              Perbaiki di Kantor Pos &amp; Target
            </button>
          )}
        </p>
      )}
    </section>
  );
};

export default KartuPeta;

import { divIcon, latLngBounds } from 'leaflet';
import { useEffect, useMemo } from 'react';
import { Marker, useMap } from 'react-leaflet';
import PetaLeaflet from '@components/PetaLeaflet';
import { cariKecamatan } from '@data/kecamatan';
import { adaKoordinat } from '@helpers/filterPencarian';

// Pin berbentuk tetes; ujung bawahnya (17, 41) jatuh tepat di koordinat
const ikonPin = (nomor, sorot, favorit) =>
  divIcon({
    className: 'pin-hasil-wadah',
    html:
      `<span aria-hidden="true" class="pin-hasil${sorot ? ' pin-hasil-sorot' : ''}">` +
      `<span>${nomor}</span></span>` +
      (favorit ? '<span aria-hidden="true" class="pin-hati">♥</span>' : ''),
    iconSize: [34, 34],
    iconAnchor: [17, 41],
  });

const PinHasil = ({ kantor, nomor, sorot, favorit, onPilih }) => {
  const ikon = useMemo(() => ikonPin(nomor, sorot, favorit), [nomor, sorot, favorit]);
  return (
    <Marker
      position={[kantor.lat, kantor.lng]}
      icon={ikon}
      title={`${nomor}. ${kantor.nama}${favorit ? ' (favorit)' : ''}`}
      zIndexOffset={sorot ? 1000 : 0}
      eventHandlers={{ click: () => onPilih(kantor.id) }}
    />
  );
};

// kunciPas = "kode kecamatan|lat,lng;lat,lng;…": peta dipaskan ulang hanya bila isinya berubah
const AturPandangan = ({ kunciPas, fokus }) => {
  const peta = useMap();

  useEffect(() => {
    const ukuran = peta.getSize();
    if (!ukuran.x || !ukuran.y) return;
    const [kode, daftarTitik] = kunciPas.split('|');
    let batas = null;
    if (kode) {
      peta.eachLayer((l) => {
        if (l.feature?.properties.kode === kode) batas = l.getBounds();
      });
    }
    const titik = daftarTitik ? daftarTitik.split(';').map((t) => t.split(',').map(Number)) : [];
    if (!batas && titik.length > 0) batas = latLngBounds(titik);
    if (batas) peta.fitBounds(batas, { padding: [48, 48], maxZoom: 15, animate: false });
  }, [peta, kunciPas]);

  useEffect(() => {
    const ukuran = peta.getSize();
    if (!fokus || !ukuran.x || !ukuran.y) return;
    peta.panInside([fokus.lat, fokus.lng], { padding: [60, 60] });
  }, [peta, fokus]);

  return null;
};

const PetaHasil = ({
  hasil,
  kecamatanId,
  sorotId,
  fokus,
  idFavorit,
  onPilih,
  posisiZoom = 'bottomright',
}) => {
  const kecamatan = kecamatanId ? cariKecamatan(kecamatanId) : null;
  const bertitik = hasil.filter(adaKoordinat);
  const tanpaTitik = hasil.length - bertitik.length;
  const kunciPas = `${kecamatan?.kode ?? ''}|${bertitik.map((k) => `${k.lat},${k.lng}`).join(';')}`;

  return (
    <div className="relative size-full">
      <PetaLeaflet
        label="Peta hasil pencarian"
        terpilih={kecamatan?.kode ?? null}
        labelNama={false}
        putusTerpilih
        posisiZoom={posisiZoom}
        className="size-full"
      >
        {hasil.map((k, i) =>
          adaKoordinat(k) ? (
            <PinHasil
              key={`${k.id}-${i + 1}-${idFavorit.has(k.id) ? 'f' : ''}`}
              kantor={k}
              nomor={i + 1}
              sorot={k.id === sorotId}
              favorit={idFavorit.has(k.id)}
              onPilih={onPilih}
            />
          ) : null,
        )}
        <AturPandangan kunciPas={kunciPas} fokus={fokus} />
      </PetaLeaflet>

      {(kecamatan || tanpaTitik > 0) && (
        <div className="pointer-events-none absolute top-4 left-4 z-10 flex max-w-[260px] flex-col gap-1 rounded-kotak bg-putih px-3.5 py-3 text-13 shadow-peta">
          {kecamatan && (
            <>
              <span className="font-bold">Kec. {kecamatan.nama}</span>
              <span className="text-teks-2">Garis putus-putus = batas kecamatan terpilih</span>
            </>
          )}
          {tanpaTitik > 0 && (
            <span className="text-teks-2">
              {tanpaTitik} kantor pos belum punya titik di peta (lihat daftar)
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default PetaHasil;

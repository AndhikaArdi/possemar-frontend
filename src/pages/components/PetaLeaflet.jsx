import 'leaflet/dist/leaflet.css';
import { useEffect, useId, useMemo, useRef } from 'react';
import {
  GeoJSON,
  MapContainer,
  Polygon,
  TileLayer,
  ZoomControl,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import {
  BATAS_GESER,
  BATAS_SEMARANG,
  GAYA_PETA,
  PUSAT_SEMARANG,
  WARNA_PETA,
} from '@helpers/warnaPeta';
import { useBatasKecamatan } from '@hooks/useBatasKecamatan';
import Tombol from './Tombol';

const TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATRIBUSI =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const DUNIA = [
  [-89, -179],
  [-89, 179],
  [89, 179],
  [89, -179],
];

const GAYA_SOROT = {
  color: WARNA_PETA.sorot,
  weight: GAYA_PETA.garisSorot,
  fillOpacity: 1,
};

// Cincin luar tiap kecamatan menjadi lubang di lapisan gelap: area luar kota tampak redup
const lubangKota = (data) =>
  data.features.flatMap((f) => {
    const poligon =
      f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    return poligon.map((p) => p[0].map(([lng, lat]) => [lat, lng]));
  });

const RodaSetelahFokus = () => {
  const peta = useMapEvents({
    focus: () => peta.scrollWheelZoom.enable(),
    blur: () => peta.scrollWheelZoom.disable(),
  });
  return null;
};

// Zoom awal: seluruh kota pas di wadah, tanpa padding dan tanpa animasi
const PasKeSemarang = () => {
  const peta = useMap();
  useEffect(() => {
    const ukuran = peta.getSize();
    if (ukuran.x > 0 && ukuran.y > 0) {
      peta.setView(PUSAT_SEMARANG, peta.getBoundsZoom(BATAS_SEMARANG), { animate: false });
    }
  }, [peta]);
  return null;
};

const LapisanWilayah = ({ data, warna, terpilih, onPilih, idPola, labelNama, putusTerpilih }) => {
  const ref = useRef(null);

  const gaya = (fitur) => {
    const kode = fitur.properties.kode;
    const isi = warna ? warna(kode) : WARNA_PETA.bawaan;
    const pilih = kode === terpilih;
    return {
      className: `wilayah wilayah-${kode}`,
      color: pilih ? WARNA_PETA.terpilih : WARNA_PETA.garis,
      weight: pilih ? GAYA_PETA.garisTerpilih : GAYA_PETA.garis,
      dashArray: pilih && putusTerpilih ? '10 6' : null,
      fillColor: isi ?? `url(#${idPola})`,
      fillOpacity: pilih ? 1 : GAYA_PETA.isi,
    };
  };

  const depankanTerpilih = (grup) =>
    grup?.eachLayer((l) => {
      if (l.feature?.properties.kode === terpilih) l.bringToFront();
    });

  useEffect(() => {
    ref.current?.eachLayer((l) => {
      if (l.feature?.properties.kode === terpilih) l.bringToFront();
    });
  }, [terpilih]);

  return (
    <GeoJSON
      ref={ref}
      data={data}
      style={gaya}
      onEachFeature={(fitur, lapisan) => {
        if (labelNama) {
          lapisan.bindTooltip(fitur.properties.nama, {
            permanent: true,
            direction: 'center',
            className: 'label-kecamatan',
          });
        } else {
          lapisan.bindTooltip(fitur.properties.nama, { sticky: true, direction: 'top' });
        }
      }}
      eventHandlers={{
        click: (e) => onPilih?.(e.layer.feature.properties.kode),
        mouseover: (e) => {
          if (e.layer.feature.properties.kode === terpilih) {
            e.layer.setStyle({ weight: GAYA_PETA.garisTerpilih + 1 });
          } else {
            e.layer.setStyle(GAYA_SOROT);
            e.layer.bringToFront();
          }
        },
        mouseout: (e) => {
          e.layer.setStyle(gaya(e.layer.feature));
          depankanTerpilih(ref.current);
        },
      }}
    />
  );
};

const PetaLeaflet = ({
  warna,
  terpilih = null,
  onPilih,
  batas,
  label = 'Peta kecamatan Kota Semarang',
  labelNama = true,
  redup = true,
  putusTerpilih = false,
  posisiZoom = 'topleft',
  className = 'h-[520px]',
  ref,
  children,
}) => {
  const dimuat = useBatasKecamatan(!batas);
  const data = batas ?? dimuat.data;
  const idPola = `data-kurang-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const lubang = useMemo(() => (data ? lubangKota(data) : []), [data]);

  if (!data) {
    return (
      <div className={`flex flex-col items-center justify-center gap-3 bg-kerangka-2 ${className}`}>
        {dimuat.status === 'galat' ? (
          <>
            <p className="text-14 font-semibold">Peta belum bisa dimuat.</p>
            <Tombol ukuran="kecil" varian="sekunder" onClick={dimuat.cobaLagi}>
              Coba lagi
            </Tombol>
          </>
        ) : (
          <span className="size-full animate-kedip bg-kerangka">
            <span className="sr-only">Memuat peta</span>
          </span>
        )}
      </div>
    );
  }

  return (
    <div role="region" aria-label={label} className={`peta-possemar relative isolate ${className}`}>
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <defs>
          <pattern
            id={idPola}
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="8" height="8" fill={WARNA_PETA.kurangLatar} />
            <rect width="4" height="8" fill={WARNA_PETA.kurangGaris} />
          </pattern>
        </defs>
      </svg>
      <MapContainer
        ref={ref}
        center={PUSAT_SEMARANG}
        zoom={11}
        minZoom={10}
        maxZoom={18}
        maxBounds={BATAS_GESER}
        scrollWheelZoom={false}
        zoomControl={false}
        className="size-full"
      >
        <ZoomControl position={posisiZoom} zoomInTitle="Perbesar" zoomOutTitle="Perkecil" />
        <TileLayer url={TILE} attribution={ATRIBUSI} />
        {redup && (
          <Polygon
            positions={[DUNIA, ...lubang]}
            interactive={false}
            className="redup-luar-kota"
            pathOptions={{
              stroke: false,
              fillColor: WARNA_PETA.redup,
              fillOpacity: GAYA_PETA.redup,
            }}
          />
        )}
        <LapisanWilayah
          data={data}
          warna={warna}
          terpilih={terpilih}
          onPilih={onPilih}
          idPola={idPola}
          labelNama={labelNama}
          putusTerpilih={putusTerpilih}
        />
        <RodaSetelahFokus />
        <PasKeSemarang />
        {children}
      </MapContainer>
    </div>
  );
};

export default PetaLeaflet;

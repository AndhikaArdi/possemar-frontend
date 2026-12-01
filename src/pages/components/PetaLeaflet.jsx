import 'leaflet/dist/leaflet.css';
import { useEffect, useId, useRef } from 'react';
import { GeoJSON, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { BATAS_SEMARANG, PUSAT_SEMARANG, WARNA_PETA } from '@helpers/warnaPeta';
import { useBatasKecamatan } from '@hooks/useBatasKecamatan';
import Tombol from './Tombol';

const TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATRIBUSI =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const RodaSetelahFokus = () => {
  const peta = useMapEvents({
    focus: () => peta.scrollWheelZoom.enable(),
    blur: () => peta.scrollWheelZoom.disable(),
  });
  return null;
};

const PasKeSemarang = () => {
  const peta = useMap();
  useEffect(() => {
    const ukuran = peta.getSize();
    if (ukuran.x > 0 && ukuran.y > 0) peta.fitBounds(BATAS_SEMARANG, { padding: [16, 16] });
  }, [peta]);
  return null;
};

const LapisanWilayah = ({ data, warna, terpilih, onPilih, idPola }) => {
  const ref = useRef(null);

  const gaya = (fitur) => {
    const kode = fitur.properties.kode;
    const isi = warna ? warna(kode) : WARNA_PETA.bawaan;
    const pilih = kode === terpilih;
    return {
      className: `wilayah wilayah-${kode}`,
      color: pilih ? WARNA_PETA.terpilih : WARNA_PETA.garis,
      weight: pilih ? 4 : 2,
      dashArray: pilih ? '12 6' : null,
      fillColor: isi ?? `url(#${idPola})`,
      fillOpacity: 1,
    };
  };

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
      onEachFeature={(fitur, lapisan) =>
        lapisan.bindTooltip(fitur.properties.nama, { sticky: true, direction: 'top' })
      }
      eventHandlers={{ click: (e) => onPilih?.(e.layer.feature.properties.kode) }}
    />
  );
};

const PetaLeaflet = ({
  warna,
  terpilih = null,
  onPilih,
  batas,
  label = 'Peta kecamatan Kota Semarang',
  className = 'h-[520px]',
  ref,
  children,
}) => {
  const dimuat = useBatasKecamatan(!batas);
  const data = batas ?? dimuat.data;
  const idPola = `data-kurang-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;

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
        scrollWheelZoom={false}
        className="size-full"
      >
        <TileLayer url={TILE} attribution={ATRIBUSI} />
        <LapisanWilayah
          data={data}
          warna={warna}
          terpilih={terpilih}
          onPilih={onPilih}
          idPola={idPola}
        />
        <RodaSetelahFokus />
        <PasKeSemarang />
        {children}
      </MapContainer>
    </div>
  );
};

export default PetaLeaflet;

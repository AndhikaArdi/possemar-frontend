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

// Cincin luar kecamatan menjadi lubang di lapisan gelap: area di luarnya tampak redup
const cincinLuar = (f) => {
  const poligon = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  return poligon.map((p) => p[0].map(([lng, lat]) => [lat, lng]));
};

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

// Isi label tetap: nama, dan angka di bawahnya bila ada (Peta Wilayah admin). Elemen DOM, bukan
// HTML, agar teks tidak pernah ditafsirkan sebagai markup.
const isiLabel = (nama, nilai) => {
  if (nilai === null || nilai === undefined) return nama;
  const el = document.createElement('span');
  el.append(nama, document.createElement('br'));
  const b = document.createElement('b');
  b.textContent = nilai;
  el.append(b);
  return el;
};

const LapisanWilayah = ({
  data,
  warna,
  terpilih,
  onPilih,
  idPola,
  labelNama,
  labelNilai,
  bening,
}) => {
  const ref = useRef(null);

  const gaya = (fitur) => {
    const kode = fitur.properties.kode;
    if (bening) {
      return {
        className: `wilayah wilayah-${kode}`,
        color: WARNA_PETA.garis,
        weight: GAYA_PETA.garis,
        fillColor: WARNA_PETA.sorot,
        fillOpacity: 0,
      };
    }
    const isi = warna ? warna(kode) : WARNA_PETA.bawaan;
    const pilih = kode === terpilih;
    return {
      className: `wilayah wilayah-${kode}`,
      color: pilih ? WARNA_PETA.terpilih : WARNA_PETA.garis,
      weight: pilih ? GAYA_PETA.garisTerpilih : GAYA_PETA.garis,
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
          lapisan.bindTooltip(
            isiLabel(fitur.properties.nama, labelNilai?.(fitur.properties.kode)),
            {
              permanent: true,
              direction: 'center',
              className: 'label-kecamatan',
            },
          );
        } else {
          const nama = fitur.properties.nama;
          const teks = bening && onPilih ? `Kec. ${nama} · klik untuk memilih` : nama;
          lapisan.bindTooltip(teks, { sticky: true, direction: 'top' });
        }
      }}
      eventHandlers={{
        click: (e) => onPilih?.(e.layer.feature.properties.kode),
        mouseover: (e) => {
          if (bening) {
            e.layer.setStyle({ color: WARNA_PETA.sorot, weight: GAYA_PETA.garisSorot });
            e.layer.bringToFront();
          } else if (e.layer.feature.properties.kode === terpilih) {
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

// Peta bening dengan kecamatan terpilih: hanya garis kecamatan itu, tidak bisa diklik
const GarisTerpilih = ({ fitur }) => (
  <GeoJSON
    data={fitur}
    interactive={false}
    style={() => ({
      className: `wilayah wilayah-${fitur.properties.kode} wilayah-terpilih`,
      color: WARNA_PETA.terpilih,
      weight: GAYA_PETA.garisBening,
      dashArray: '10 6',
      fill: false,
    })}
  />
);

// labelNilai(kode) → teks angka di bawah nama kecamatan (opsional; label ikut berganti bila angkanya
// berganti). mode "warna": isi kecamatan diwarnai (Beranda). mode "bening": isi transparan sehingga peta
// asli terlihat; bila ada kecamatan terpilih, hanya kecamatan itu yang terang dan bergaris,
// kecamatan lain ikut gelap seperti luar kota (Hasil Pencarian)
const PetaLeaflet = ({
  warna,
  terpilih = null,
  onPilih,
  batas,
  label = 'Peta kecamatan Kota Semarang',
  labelNama = true,
  labelNilai,
  redup = true,
  mode = 'warna',
  posisiZoom = 'topleft',
  className = 'h-[520px]',
  ref,
  children,
}) => {
  const dimuat = useBatasKecamatan(!batas);
  const data = batas ?? dimuat.data;
  const idPola = `data-kurang-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const bening = mode === 'bening';
  const fiturTerpilih =
    bening && terpilih && data
      ? (data.features.find((f) => f.properties.kode === terpilih) ?? null)
      : null;
  const kunciLabel =
    labelNilai && data
      ? data.features.map((f) => labelNilai(f.properties.kode) ?? '').join('|')
      : '';
  const lubang = useMemo(() => {
    if (!data) return [];
    return fiturTerpilih ? cincinLuar(fiturTerpilih) : data.features.flatMap(cincinLuar);
  }, [data, fiturTerpilih]);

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
              fillOpacity: bening ? GAYA_PETA.redupBening : GAYA_PETA.redup,
            }}
          />
        )}
        {fiturTerpilih ? (
          <GarisTerpilih key={fiturTerpilih.properties.kode} fitur={fiturTerpilih} />
        ) : (
          <LapisanWilayah
            key={kunciLabel}
            data={data}
            warna={warna}
            terpilih={terpilih}
            onPilih={onPilih}
            idPola={idPola}
            labelNama={labelNama}
            labelNilai={labelNilai}
            bening={bening}
          />
        )}
        <RodaSetelahFokus />
        <PasKeSemarang />
        {children}
      </MapContainer>
    </div>
  );
};

export default PetaLeaflet;

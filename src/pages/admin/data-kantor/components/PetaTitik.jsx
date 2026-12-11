import { divIcon } from 'leaflet';
import { useEffect } from 'react';
import { Marker, useMap } from 'react-leaflet';
import PetaLeaflet from '@components/PetaLeaflet';

const IKON_PIN = divIcon({
  className: 'pin-hasil-wadah',
  html: '<span aria-hidden="true" class="pin-hasil"><span class="pin-titik"></span></span>',
  iconSize: [34, 34],
  iconAnchor: [17, 41],
});

const bulat = (x) => Math.round(x * 1e6) / 1e6;

// Pusatkan peta ke titik; zoom hanya diperbesar bila masih jauh
const IkutiTitik = ({ lat, lng }) => {
  const peta = useMap();
  useEffect(() => {
    const ukuran = peta.getSize();
    if (!ukuran.x || !ukuran.y || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
    peta.setView([lat, lng], Math.max(peta.getZoom(), 15), { animate: false });
  }, [peta, lat, lng]);
  return null;
};

// Peta kecil Ubah data (2): garis kecamatan terpilih + pin yang bisa digeser. Titik juga bisa
// diketik di isian Lintang/Bujur (di induk); onGeser(lat, lng) dibulatkan 6 desimal. Tanpa
// onGeser pin diam (pratinjau Tambah kantor pos).
const PetaTitik = ({ lat, lng, kodeKecamatan, onGeser, batas, tinggi = 'h-[220px]' }) => (
  <PetaLeaflet
    label={onGeser ? 'Peta kecil titik lokasi (pin bisa digeser)' : 'Peta kecil titik lokasi'}
    mode="bening"
    terpilih={kodeKecamatan}
    labelNama={false}
    batas={batas}
    className={`${tinggi} overflow-hidden rounded-isian border border-garis`}
  >
    {Number.isFinite(lat) && Number.isFinite(lng) && (
      <Marker
        position={[lat, lng]}
        icon={IKON_PIN}
        draggable={Boolean(onGeser)}
        title={onGeser ? 'Geser pin ke titik kantor pos' : undefined}
        eventHandlers={
          onGeser
            ? {
                dragend: (e) => {
                  const p = e.target.getLatLng();
                  onGeser(bulat(p.lat), bulat(p.lng));
                },
              }
            : undefined
        }
      />
    )}
    <IkutiTitik lat={lat} lng={lng} />
  </PetaLeaflet>
);

export default PetaTitik;

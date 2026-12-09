import { divIcon } from 'leaflet';
import { useEffect } from 'react';
import { Marker, useMap } from 'react-leaflet';
import PetaLeaflet from '@components/PetaLeaflet';
import { cariKecamatan } from '@data/kecamatan';
import { adaKoordinat } from '@helpers/filterPencarian';
import { tanggalPanjang } from '@helpers/format';
import { jadwalMingguan } from '@helpers/statusBuka';

const KARTU = 'rounded-panel border border-garis bg-putih';

const IKON_PIN = divIcon({
  className: 'pin-hasil-wadah',
  html: '<span aria-hidden="true" class="pin-hasil"><span class="pin-titik"></span></span>',
  iconSize: [34, 34],
  iconAnchor: [17, 41],
});

// Pusatkan ke kantor pos; tanpa koordinat, paskan ke kecamatannya
const AturPeta = ({ lat, lng, kode }) => {
  const peta = useMap();
  useEffect(() => {
    const ukuran = peta.getSize();
    if (!ukuran.x || !ukuran.y) return;
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      peta.setView([lat, lng], 15, { animate: false });
      return;
    }
    peta.eachLayer((l) => {
      if (kode && l.feature?.properties.kode === kode) {
        peta.fitBounds(l.getBounds(), { padding: [16, 16], animate: false });
      }
    });
  }, [peta, lat, lng, kode]);
  return null;
};

const PetaLokasi = ({ kantor, kecamatan }) => {
  const bertitik = adaKoordinat(kantor);
  return (
    <section aria-label="Lokasi di peta" className={`overflow-hidden ${KARTU}`}>
      <PetaLeaflet
        label={`Peta lokasi ${kantor.nama}`}
        mode="bening"
        terpilih={kecamatan?.kode ?? null}
        labelNama={false}
        className="h-[220px]"
      >
        {bertitik && (
          <Marker
            position={[kantor.lat, kantor.lng]}
            icon={IKON_PIN}
            interactive={false}
            keyboard={false}
          />
        )}
        <AturPeta lat={kantor.lat} lng={kantor.lng} kode={kecamatan?.kode ?? null} />
      </PetaLeaflet>
      <p className="px-[18px] py-3.5 text-14 text-teks-2">
        {kecamatan ? `Kec. ${kecamatan.nama}` : 'Kecamatan belum diketahui'}
        {!bertitik && ' · titik lokasinya belum ada di peta'}
      </p>
    </section>
  );
};

const JamOperasional = ({ kantor }) => {
  const baris = jadwalMingguan(kantor.jam_operasional, kantor.jam_operasional_teks);
  return (
    <section aria-labelledby="judul-jam" className={`${KARTU} p-5`}>
      <h2 id="judul-jam" className="mb-3 text-16 font-extrabold">
        Jam operasional
      </h2>
      {baris.length === 0 ? (
        <p className="text-14 text-teks-2">Jam operasional belum tersedia.</p>
      ) : (
        <dl className="flex flex-col">
          {baris.map((b) => (
            <div
              key={b.kunci}
              aria-current={b.hariIni ? 'date' : undefined}
              className={`flex justify-between gap-3 py-1.5 text-14 ${b.hariIni ? 'font-bold' : ''}`}
            >
              <dt>
                {b.hari}
                {b.hariIni && <span className="sr-only"> (hari ini)</span>}
              </dt>
              <dd className="text-right">{b.jam}</dd>
            </div>
          ))}
        </dl>
      )}
      {kantor.terakhir_discrape_pada && (
        <p className="mt-2.5 text-12 text-teks-2">
          Dari Google Maps, diperbarui {tanggalPanjang(kantor.terakhir_discrape_pada)}
        </p>
      )}
    </section>
  );
};

// Kolom samping: peta kecil + kecamatan, jam operasional
const SampingLokasi = ({ kantor, className = '' }) => {
  const kecamatan = cariKecamatan(kantor.kecamatan_id);
  return (
    <aside aria-label="Lokasi dan jam operasional" className={`flex flex-col gap-6 ${className}`}>
      <PetaLokasi kantor={kantor} kecamatan={kecamatan} />
      <JamOperasional kantor={kantor} />
    </aside>
  );
};

export default SampingLokasi;

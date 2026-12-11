import IsianTeks from '@components/IsianTeks';
import KolomPilihan from '@components/KolomPilihan';
import { KECAMATAN, cariKecamatan } from '@data/kecamatan';
import { dalamSemarang, kecamatanDariTitik } from '@helpers/kantorTarget';
import PetaTitik from './PetaTitik';

const PILIHAN_KECAMATAN = [
  { nilai: '', label: 'Tanpa kecamatan' },
  ...KECAMATAN.map((k) => ({ nilai: String(k.id), label: k.nama })),
];
const angka = (teks) => (teks.trim() === '' ? NaN : Number(teks.replace(',', '.')));

// Kecamatan (+ saran dari titik koordinat) dan titik lokasi (peta kecil dengan pin yang bisa
// digeser, atau ketik Lintang/Bujur). Titik di luar Kota Semarang hanya diberi peringatan
// (fitur_admin_kantor_pos.md 6 no. 2). batas = GeoJSON kecamatan (null selama dimuat).
const BagianLokasi = ({ kec, lat, lng, batas, galat, onKec, onLat, onLng }) => {
  const latN = angka(lat);
  const lngN = angka(lng);
  const saran = kecamatanDariTitik(batas, latN, lngN);
  const diLuar =
    Number.isFinite(latN) && Number.isFinite(lngN) && !dalamSemarang(batas, latN, lngN);
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <KolomPilihan
          label="Kecamatan"
          pilihan={PILIHAN_KECAMATAN}
          value={kec === null ? '' : String(kec)}
          onChange={(e) => onKec(e.target.value ? Number(e.target.value) : null)}
          galat={galat.kecamatan}
        />
        {saran && saran.id !== kec && (
          <p className="flex flex-wrap items-center gap-2 text-12 text-info-teks-2">
            Saran dari titik koordinat: {saran.nama}
            <button type="button" onClick={() => onKec(saran.id)} className="font-bold underline">
              Pakai saran
            </button>
          </p>
        )}
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-13 font-bold">Titik lokasi</legend>
        <PetaTitik
          lat={latN}
          lng={lngN}
          kodeKecamatan={cariKecamatan(kec)?.kode ?? null}
          batas={batas ?? undefined}
          onGeser={(a, b) => {
            onLat(String(a));
            onLng(String(b));
          }}
        />
        <div className="grid grid-cols-2 gap-2">
          <IsianTeks
            label="Lintang"
            inputMode="decimal"
            value={lat}
            onChange={(e) => onLat(e.target.value)}
            galat={galat.lat}
          />
          <IsianTeks
            label="Bujur"
            inputMode="decimal"
            value={lng}
            onChange={(e) => onLng(e.target.value)}
            galat={galat.lng}
          />
        </div>
        {diLuar && (
          <p role="alert" className="rounded-isian bg-kuning px-3 py-2 text-13 text-kuning-teks">
            Titik ini di luar batas Kota Semarang. Periksa lagi sebelum menyimpan.
          </p>
        )}
      </fieldset>
    </>
  );
};

export default BagianLokasi;

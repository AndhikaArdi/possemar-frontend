import { useState } from 'react';
import PetaLeaflet from '@components/PetaLeaflet';
import { KECAMATAN, cariKecamatanKode } from '@data/kecamatan';

const CONTOH_WARNA = ['#f0e2cc', '#e1c49a', '#d9b98b', '#c79a62', '#a9743f', '#7a3e12'];
const KURANG = new Set(['smg-03', 'smg-07', 'smg-11', 'smg-16']);
const warnaContoh = (kode) =>
  KURANG.has(kode) ? null : CONTOH_WARNA[Number(kode.slice(4)) % CONTOH_WARNA.length];

const ContohPeta = () => {
  const [terpilih, setTerpilih] = useState('smg-15');
  return (
    <div className="latar-titik min-h-screen">
      <div className="mx-auto flex max-w-isi flex-col gap-4 px-6 py-8">
        <h1 className="font-judul text-28 font-extrabold">Contoh PetaLeaflet (sementara)</h1>
        <p className="text-14 text-teks-2">
          Klik wilayah untuk memilih. Gulir halaman di atas peta: peta tidak membesar sampai diklik.
          Abu bergaris = Data kurang.
        </p>
        <label className="flex items-center gap-2 text-14">
          Wilayah terpilih
          <select
            value={terpilih}
            onChange={(e) => setTerpilih(e.target.value)}
            className="min-h-10 rounded-tombol border border-garis-isian bg-putih px-2"
          >
            {KECAMATAN.map((k) => (
              <option key={k.kode} value={k.kode}>
                {k.nama}
              </option>
            ))}
          </select>
          <strong>{cariKecamatanKode(terpilih)?.nama}</strong>
        </label>
        <div className="overflow-hidden rounded-panel border border-garis bg-putih">
          <PetaLeaflet warna={warnaContoh} terpilih={terpilih} onPilih={setTerpilih} />
        </div>
        <div aria-hidden="true" className="h-[600px]" />
      </div>
    </div>
  );
};

export default ContohPeta;

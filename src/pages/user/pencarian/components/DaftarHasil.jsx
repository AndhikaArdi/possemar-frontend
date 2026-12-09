import { useEffect, useRef } from 'react';
import BarisKerangka from '@components/BarisKerangka';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import BarisHasil from './BarisHasil';

const Memuat = ({ disiapkan }) => (
  <>
    {disiapkan ? (
      <div className="p-5">
        <KeadaanMuat jenis="disiapkan" />
      </div>
    ) : (
      <span role="status" className="sr-only">
        Memuat hasil…
      </span>
    )}
    <div className="divide-y divide-garis-pemisah">
      {Array.from({ length: 6 }, (_, i) => (
        <BarisKerangka key={i} />
      ))}
    </div>
  </>
);

// Daftar hasil bernomor beserta keadaan muat/galat/kosong. Baris yang dipilih lewat pin
// (gulirKe) digulir ke tampilan.
const DaftarHasil = ({
  keadaan,
  hasil,
  aspek,
  sorotId,
  gulirKe,
  dariPencarian,
  adaFilter,
  onSorot,
  onCobaLagi,
  onKosongkan,
}) => {
  const baris = useRef(new Map());

  useEffect(() => {
    if (!gulirKe) return;
    const tenang = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    baris.current
      .get(gulirKe.id)
      ?.scrollIntoView({ block: 'nearest', behavior: tenang ? 'auto' : 'smooth' });
  }, [gulirKe]);

  if (keadaan === 'memuat' || keadaan === 'disiapkan') {
    return <Memuat disiapkan={keadaan === 'disiapkan'} />;
  }
  if (keadaan === 'galat') {
    return (
      <div className="p-5">
        <KeadaanMuat jenis="galat" onCobaLagi={onCobaLagi} />
      </div>
    );
  }
  if (keadaan === 'kosong') {
    return (
      <div className="p-5">
        <KeadaanMuat
          jenis="kosong"
          judul="Tidak ada kantor pos yang cocok"
          pesan={
            adaFilter
              ? 'Coba hapus sebagian filter atau ganti kata cari.'
              : 'Coba kata lain, misalnya nama jalan atau kecamatan.'
          }
          aksi={
            <Tombol onClick={onKosongkan}>
              {adaFilter ? 'Hapus filter' : 'Lihat semua kantor pos'}
            </Tombol>
          }
        />
      </div>
    );
  }

  return (
    <ol className="divide-y divide-garis-pemisah">
      {hasil.map((kantor, i) => (
        <li
          key={kantor.id}
          ref={(el) => {
            baris.current.set(kantor.id, el);
            return () => baris.current.delete(kantor.id);
          }}
        >
          <BarisHasil
            kantor={kantor}
            nomor={i + 1}
            aspek={aspek}
            tersorot={kantor.id === sorotId}
            dariPencarian={dariPencarian}
            onSorot={onSorot}
          />
        </li>
      ))}
    </ol>
  );
};

export default DaftarHasil;

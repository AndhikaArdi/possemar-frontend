import { useLocation } from 'react-router';
import Tombol from '@components/Tombol';
import { alamatMasuk } from '@helpers/tautan';

// Fitur yang butuh login, untuk tamu: isi diburamkan dan tidak bisa diklik, diketik, atau
// dijangkau keyboard (inert); pesan dan Masuk / Daftar di atasnya. Judul fitur diletakkan di luar
// komponen ini. Isi cukup tampilan kosong, tanpa data siapa pun.
const GerbangLogin = ({ pesan, children, className = '' }) => {
  const lokasi = useLocation();
  return (
    <div className={`relative ${className}`}>
      <div inert aria-hidden="true" className="pointer-events-none blur-[5px] select-none">
        {children}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gading/35 p-4 text-center">
        <p className="text-15 font-bold">{pesan}</p>
        <Tombol ke={alamatMasuk(lokasi)}>Masuk / Daftar</Tombol>
      </div>
    </div>
  );
};

export default GerbangLogin;

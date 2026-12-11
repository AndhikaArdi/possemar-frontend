import Tombol from '@components/Tombol';
import { useAksiTampilUlasan } from '@hooks/useAksiTampilUlasan';

// "Munculkan" satu ulasan disembunyikan (konfirmasi; klik ganda tidak mengirim dua kali)
const TombolMunculkan = ({ id, ukuran = 'kecil' }) => {
  const aksi = useAksiTampilUlasan(id);
  return (
    <Tombol
      varian="sekunder"
      ukuran={ukuran}
      onClick={aksi.munculkanKembali}
      memproses={aksi.memprosesMunculkan}
    >
      Munculkan
    </Tombol>
  );
};

export default TombolMunculkan;

import { useState } from 'react';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { LEBAR_FILTER_LEBAR } from '@helpers/layar';
import { useLayarMinimal } from '@hooks/useLayarMinimal';
import IkonAdmin from './IkonAdmin';

// Deretan filter yang dilipat di layar sempit (< 768 px). Layar lebar: children tampil apa adanya
// (dibungkus `kelasBaris` bila diberi). Layar sempit: satu tombol "{label} (n)" (n = jumlahAktif)
// yang membuka Modal tampilan bawah berisi children yang sama; logika filter dan URL tidak berubah
// karena children-nya sama. Modal: fokus ke isian pertama, Tab terkurung, Escape/✕/klik luar
// menutup dan fokus kembali ke tombol. Isian cari tidak dimasukkan ke sini (tetap terlihat).
const FilterLipat = ({
  label = 'Filter',
  judul = label,
  jumlahAktif = 0,
  onHapusSemua,
  kelasBaris,
  children,
}) => {
  const lebar = useLayarMinimal(LEBAR_FILTER_LEBAR);
  const [terbuka, setTerbuka] = useState(false);
  // Jendela dilebarkan saat panel terbuka: panel ditutup, agar tidak muncul lagi saat disempitkan
  if (lebar && terbuka) setTerbuka(false);

  if (lebar) return kelasBaris ? <div className={kelasBaris}>{children}</div> : children;

  return (
    <>
      <Tombol
        varian="sekunder"
        ukuran="sedang"
        aria-haspopup="dialog"
        onClick={() => setTerbuka(true)}
      >
        <IkonAdmin nama="filter" ukuran={16} tebal={2} />
        {jumlahAktif > 0 ? `${label} (${jumlahAktif})` : label}
      </Tombol>
      <Modal terbuka={terbuka} onTutup={() => setTerbuka(false)} judul={judul} tampilan="bawah">
        <div className="flex flex-col items-stretch gap-4">{children}</div>
        <div className="flex flex-wrap justify-end gap-2.5 border-t border-garis-pemisah pt-4">
          {onHapusSemua && jumlahAktif > 0 && (
            <Tombol varian="teks" onClick={onHapusSemua}>
              Hapus filter
            </Tombol>
          )}
          <Tombol onClick={() => setTerbuka(false)}>Selesai</Tombol>
        </div>
      </Modal>
    </>
  );
};

export default FilterLipat;

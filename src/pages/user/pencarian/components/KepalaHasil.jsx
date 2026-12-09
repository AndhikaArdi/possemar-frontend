import { useState } from 'react';
import FilterPencarian from '@components/FilterPencarian';
import Ikon from '@components/Ikon';
import Modal from '@components/Modal';
import PilihanSegmen from '@components/PilihanSegmen';
import Tombol from '@components/Tombol';
import { FILTER_KOSONG, chipFilter, hapusFilter } from '@helpers/filterPencarian';
import FilterPil from './FilterPil';

const TAMPILAN = [
  { nilai: 'daftar', label: 'Daftar' },
  { nilai: 'peta', label: 'Peta' },
];

// ringkas: di dalam kartu desktop, chip 32 px tanpa latar/tepi sendiri
const ChipAktif = ({ chip, onHapus, onHapusSemua, ringkas = false }) => {
  const tinggi = ringkas ? 'min-h-8' : 'min-h-9';
  return (
    <div
      role="group"
      aria-label="Filter aktif"
      className={`flex flex-wrap items-center gap-2 ${ringkas ? 'mt-2' : 'bg-putih px-4 pb-3 sm:px-6'}`}
    >
      <span className="text-13 text-teks-2">Filter aktif:</span>
      {chip.map((c) => (
        <button
          key={c.kunci}
          type="button"
          onClick={() => onHapus(c.kunci)}
          aria-label={`Hapus filter ${c.label}`}
          className={`inline-flex ${tinggi} items-center gap-1.5 rounded-full border border-garis-isian bg-chip-aktif pr-2.5 pl-3.5 text-13 font-semibold text-sogan-tua hover:border-sogan`}
        >
          {c.label}
          <Ikon nama="tutup" ukuran={14} tebal={2.4} />
        </button>
      ))}
      <button
        type="button"
        onClick={onHapusSemua}
        className={`${tinggi} rounded-full px-3 text-14 font-semibold text-sogan hover:bg-gading`}
      >
        Hapus filter
      </button>
    </div>
  );
};

// Bagian atas Hasil Pencarian: baris filter pil + chip (desktop, di dalam kartu) atau tombol
// Filter + Daftar/Peta (ponsel), lalu garis emas. Perubahan filter langsung diterapkan.
const KepalaHasil = ({
  filter,
  onUbah,
  login,
  adaLokasi,
  desktop,
  jumlahHasil,
  tampilan,
  onTampilan,
}) => {
  const [panelTerbuka, setPanelTerbuka] = useState(false);
  const chip = chipFilter(filter);
  const kosongkan = () => onUbah({ ...FILTER_KOSONG, q: filter.q });
  const chipAktif = (ringkas) =>
    chip.length > 0 && (
      <ChipAktif
        chip={chip}
        onHapus={(kunci) => onUbah(hapusFilter(filter, kunci))}
        onHapusSemua={kosongkan}
        ringkas={ringkas}
      />
    );

  return (
    <>
      {desktop ? (
        <div className="bg-putih px-5 py-2.5">
          <FilterPil nilai={filter} onUbah={onUbah} login={login} adaLokasi={adaLokasi} />
          {chipAktif(true)}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3 bg-putih px-4 py-3">
            <Tombol
              varian="sekunder"
              ukuran="kecil"
              onClick={() => setPanelTerbuka(true)}
              aria-haspopup="dialog"
              className="min-h-11 px-4"
            >
              <Ikon nama="filter" ukuran={16} />
              Filter{chip.length > 0 && ` (${chip.length})`}
            </Tombol>
            <PilihanSegmen
              label="Tampilan hasil"
              pilihan={TAMPILAN}
              nilai={tampilan}
              onPilih={onTampilan}
            />
          </div>
          {chipAktif(false)}
        </>
      )}
      <div aria-hidden="true" className="h-[3px] bg-emas" />

      {!desktop && (
        <Modal
          terbuka={panelTerbuka}
          onTutup={() => setPanelTerbuka(false)}
          judul="Filter"
          tampilan="bawah"
        >
          <FilterPencarian nilai={filter} onUbah={onUbah} login={login} adaLokasi={adaLokasi} />
          <div className="flex flex-wrap justify-end gap-2.5 border-t border-garis-pemisah pt-4">
            <Tombol varian="teks" onClick={kosongkan}>
              Hapus filter
            </Tombol>
            <Tombol onClick={() => setPanelTerbuka(false)}>
              {jumlahHasil === null ? 'Tampilkan hasil' : `Tampilkan ${jumlahHasil} hasil`}
            </Tombol>
          </div>
        </Modal>
      )}
    </>
  );
};

export default KepalaHasil;

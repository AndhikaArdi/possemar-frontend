import { keepPreviousData } from '@tanstack/react-query';
import TabelData from '@admin/components/TabelData';
import KeadaanMuat from '@components/KeadaanMuat';
import KolomPilihan from '@components/KolomPilihan';
import Lencana from '@components/Lencana';
import MuatLagi from '@components/MuatLagi';
import { tanggalJam, usd } from '@helpers/format';
import { LABEL_JENIS_PEKERJAAN } from '@helpers/pekerjaan';
import {
  STATUS_PEKERJAAN,
  durasiPekerjaan,
  durasiSingkat,
  pemicuPekerjaan,
  teksHasilPekerjaan,
} from '@helpers/riwayat';
import { usePerkembanganData, useRiwayatPekerjaan } from '@hooks/data/admin/pekerjaan';
import DetailRun from './DetailRun';
import GrafikPerkembangan from './GrafikPerkembangan';

const PILIHAN_JENIS = [
  { nilai: '', label: 'Semua jenis' },
  ...Object.entries(LABEL_JENIS_PEKERJAAN).map(([nilai, label]) => ({ nilai, label })),
];
const PILIHAN_STATUS = [
  { nilai: '', label: 'Semua status' },
  ...Object.entries(STATUS_PEKERJAAN).map(([nilai, s]) => ({ nilai, label: s.label })),
];
const KARTU = 'rounded-kotak border border-garis bg-putih';

const KOLOM = [
  { kunci: 'mulai', judul: 'Mulai', isi: (p) => tanggalJam(p.mulai), kelas: 'whitespace-nowrap' },
  {
    kunci: 'jenis',
    judul: 'Jenis',
    utama: true,
    isi: (p) => LABEL_JENIS_PEKERJAAN[p.jenis] ?? p.jenis,
  },
  { kunci: 'pemicu', judul: 'Pemicu', isi: pemicuPekerjaan },
  {
    kunci: 'status',
    judul: 'Status',
    isi: (p) => {
      const s = STATUS_PEKERJAAN[p.status] ?? { label: p.status, warna: 'abu' };
      return <Lencana warna={s.warna}>{s.label}</Lencana>;
    },
  },
  {
    kunci: 'durasi',
    judul: 'Durasi',
    isi: (p) => (p.status === 'berjalan' ? '–' : durasiSingkat(durasiPekerjaan(p))),
  },
  { kunci: 'hasil', judul: 'Hasil', isi: teksHasilPekerjaan, kelas: 'text-teks-isi' },
  {
    kunci: 'biaya',
    judul: 'Biaya',
    rata: 'kanan',
    isi: (p) => (p.biaya_usd === null || p.biaya_usd === undefined ? '–' : usd(p.biaya_usd)),
  },
];

// Tab Riwayat (fitur_admin_pembaruan_data.md 4): grafik perkembangan data, daftar semua pekerjaan
// (saringan jenis dan status di URL), dan detail run terpilih (?pekerjaan=<id>) di bawah daftar.
const TabRiwayat = ({ idPekerjaan, saringan, onUbah, onBukaKemajuan, onBukaUlasanGagal }) => {
  const params = { jenis: saringan.jenis || undefined, status: saringan.status || undefined };
  // Saat saringan berganti, daftar lama tetap tampil sampai daftar baru datang (tanpa berkedip)
  const riwayat = useRiwayatPekerjaan(params, { placeholderData: keepPreviousData });
  const perkembangan = usePerkembanganData();
  const pilih = (id) => onUbah({ pekerjaan: id });

  return (
    <div className="flex flex-col gap-5">
      <section aria-labelledby="judul-perkembangan" className={`flex flex-col gap-3 p-5 ${KARTU}`}>
        <div>
          <h2 id="judul-perkembangan" className="text-17 font-extrabold">
            Perkembangan data
          </h2>
          <p className="mt-1 text-13 text-teks-2">
            Ulasan Google tampil setelah tiap run Perbarui Data, review baru dan hilang per run, dan
            biayanya. Klik satu run untuk melihat detailnya.
          </p>
        </div>
        {perkembangan.isError && (
          <KeadaanMuat jenis="galat" onCobaLagi={() => perkembangan.refetch()} />
        )}
        {perkembangan.isPending && <KeadaanMuat jenis="memuat" />}
        {perkembangan.data && (
          <GrafikPerkembangan data={perkembangan.data} terpilih={idPekerjaan} onPilih={pilih} />
        )}
      </section>

      <section aria-labelledby="judul-daftar-riwayat" className={`overflow-hidden ${KARTU}`}>
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-4 pb-3">
          <h2 id="judul-daftar-riwayat" className="text-17 font-extrabold">
            Semua pekerjaan
          </h2>
          <div className="flex flex-wrap gap-3">
            <KolomPilihan
              label="Jenis"
              gayaLabel="filter"
              pilihan={PILIHAN_JENIS}
              value={saringan.jenis}
              onChange={(e) => onUbah({ jenis: e.target.value || null })}
            />
            <KolomPilihan
              label="Status"
              gayaLabel="filter"
              pilihan={PILIHAN_STATUS}
              value={saringan.status}
              onChange={(e) => onUbah({ status: e.target.value || null })}
            />
          </div>
        </div>
        {riwayat.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => riwayat.refetch()} />}
        {riwayat.isPending && <KeadaanMuat jenis="memuat" />}
        {riwayat.data && (
          <TabelData
            judul="Riwayat pekerjaan"
            kolom={KOLOM}
            baris={riwayat.data.daftar}
            onPilihBaris={(p) => pilih(p.id)}
            terpilih={idPekerjaan}
            kosong="Tidak ada pekerjaan untuk saringan ini."
          />
        )}
        <div className="px-5 py-3 empty:hidden">
          <MuatLagi
            adaLagi={riwayat.hasNextPage}
            memuat={riwayat.isFetchingNextPage}
            onMuat={() => riwayat.fetchNextPage()}
          />
        </div>
      </section>

      {idPekerjaan && (
        <DetailRun
          id={idPekerjaan}
          perkembangan={perkembangan.data}
          onTutup={() => onUbah({ pekerjaan: null })}
          onBukaKemajuan={onBukaKemajuan}
          onBukaUlasanGagal={onBukaUlasanGagal}
        />
      )}
    </div>
  );
};

export default TabRiwayat;

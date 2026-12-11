import TabelData from '@admin/components/TabelData';
import KeadaanMuat from '@components/KeadaanMuat';
import Lencana from '@components/Lencana';
import { angka, desimal } from '@helpers/format';
import { STATUS_BATCH } from '@helpers/pekerjaan';

const strip = (b, nilai) => (b.status === 'menunggu' ? '–' : angka(nilai));

const KOLOM = [
  { kunci: 'no', judul: 'No.', isi: (b) => angka(b.no) },
  { kunci: 'jumlah', judul: 'Review', rata: 'kanan', isi: (b) => angka(b.jumlah) },
  { kunci: 'selesai', judul: 'Selesai', rata: 'kanan', isi: (b) => strip(b, b.selesai) },
  { kunci: 'gagal', judul: 'Gagal', rata: 'kanan', isi: (b) => strip(b, b.gagal) },
  { kunci: 'aturan', judul: 'Aturan', rata: 'kanan', isi: (b) => strip(b, b.jalur_aturan) },
  {
    kunci: 'durasi',
    judul: 'Durasi',
    rata: 'kanan',
    isi: (b) =>
      b.durasi_detik !== null && b.durasi_detik !== undefined
        ? `${desimal(b.durasi_detik, 1)} dtk`
        : b.status === 'berjalan'
          ? '…'
          : '–',
  },
  {
    kunci: 'status',
    judul: 'Status',
    isi: (b) => {
      const s = STATUS_BATCH[b.status] ?? { label: b.status, warna: 'abu' };
      return (
        <span className="flex flex-col items-start gap-0.5">
          <Lencana warna={s.warna}>{s.label}</Lencana>
          {b.pesan_error && <span className="text-11 text-teks-2">{b.pesan_error}</span>}
        </span>
      );
    },
  },
];

// Tabel batch Update Analisis (A-80; fitur_admin_pembaruan_data.md 3.2)
const TabelBatch = ({ batch }) => (
  <section
    aria-labelledby="judul-batch"
    className="min-w-0 flex-[2_1_420px] overflow-hidden rounded-kotak border border-garis bg-putih"
  >
    <h2 id="judul-batch" className="px-5 py-4 text-17 font-extrabold">
      Batch
    </h2>
    {batch.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => batch.refetch()} />}
    {batch.isPending && <KeadaanMuat jenis="memuat" />}
    {batch.data && (
      <TabelData
        judul="Batch Update Analisis"
        kolom={KOLOM}
        baris={batch.data}
        kunciBaris={(b) => b.no}
        kosong="Belum ada batch."
      />
    )}
  </section>
);

export default TabelBatch;

import KartuKpi from '@admin/components/KartuKpi';
import TabelData from '@admin/components/TabelData';
import TeksPerubahan from '@admin/components/TeksPerubahan';
import Lencana from '@components/Lencana';
import { labelPendekAspek } from '@data/aspek';
import { angka } from '@helpers/format';
import { teksDurasi } from '@helpers/pekerjaan';

const KOLOM_SKOR = [
  {
    kunci: 'wilayah',
    judul: 'Kantor pos / kecamatan',
    isi: (r) => (
      <span className="flex flex-col items-start gap-0.5">
        <span className="font-bold">{r.nama}</span>
        <Lencana>{r.jenis === 'kecamatan' ? 'Kecamatan' : 'Kantor pos'}</Lencana>
      </span>
    ),
  },
  { kunci: 'aspek', judul: 'Aspek', isi: (r) => labelPendekAspek(r.aspek) },
  {
    kunci: 'skor',
    judul: 'Skor sebelum → sesudah',
    rata: 'kanan',
    isi: (r) => `${angka(r.sebelum)} → ${angka(r.sesudah)}`,
  },
  {
    kunci: 'perubahan',
    judul: 'Perubahan',
    rata: 'kanan',
    isi: (r) => <TeksPerubahan perubahan={r.sesudah - r.sebelum} jenis="skor" tampilArah />,
  },
];

// Angka hasil satu Update Analisis: dipakai layar hasil (3.3) dan detail run di Riwayat (4).
// Review gagal → tautan Jelajah Ulasan; perubahan skor hanya untuk run yang selesai.
const RingkasanAnalisis = ({ pekerjaan, onBukaGagal }) => {
  const a = pekerjaan.analisis;
  const r = pekerjaan.ringkasan ?? {};
  const durasi = pekerjaan.selesai
    ? (Date.parse(pekerjaan.selesai) - Date.parse(pekerjaan.mulai)) / 1000
    : null;
  const berhasil = pekerjaan.status === 'selesai';
  const gagal = r.gagal ?? a?.gagal ?? 0;
  const perubahan = a?.perubahan_skor ?? [];

  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
        <KartuKpi varian="sisip" label="Review dianalisis" nilaiTeks={angka(r.dianalisis)} />
        <KartuKpi varian="sisip" label="Gagal" nilaiTeks={angka(gagal)} />
        <KartuKpi varian="sisip" label="Jalur aturan" nilaiTeks={angka(r.jalur_aturan)} />
        <KartuKpi
          varian="sisip"
          label="Durasi"
          nilaiTeks={durasi !== null ? teksDurasi(durasi) : '–'}
          keterangan="termasuk membangunkan layanan ML"
        />
      </div>

      {gagal > 0 && (
        <p className="rounded-isian border border-kuning-garis bg-kuning px-4 py-3 text-14 text-kuning-teks">
          {angka(gagal)} review gagal dianalisis dan diambil lagi pada Update Analisis berikutnya.{' '}
          <button type="button" onClick={onBukaGagal} className="font-bold underline">
            Lihat di Jelajah Ulasan
          </button>
        </p>
      )}

      {berhasil && (
        <div className="flex flex-col gap-2">
          <h3 className="text-15 font-extrabold">Perubahan skor</h3>
          <p className="text-13 text-teks-2">
            Kantor pos dan kecamatan yang skor aspeknya paling banyak berubah karena run ini (maks.
            20).
          </p>
          <TabelData
            judul="Perubahan skor karena Update Analisis"
            kolom={KOLOM_SKOR}
            baris={perubahan}
            kunciBaris={(x) => `${x.jenis}-${x.id}-${x.aspek}`}
            kosong="Tidak ada skor aspek yang berubah oleh run ini."
          />
        </div>
      )}
    </>
  );
};

export default RingkasanAnalisis;

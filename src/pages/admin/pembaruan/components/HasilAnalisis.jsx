import KartuKpi from '@admin/components/KartuKpi';
import TabelData from '@admin/components/TabelData';
import TeksPerubahan from '@admin/components/TeksPerubahan';
import Lencana from '@components/Lencana';
import Tombol from '@components/Tombol';
import { labelPendekAspek } from '@data/aspek';
import { angka, tanggalJam } from '@helpers/format';
import { TAHAP_ANALISIS, teksDurasi } from '@helpers/pekerjaan';
import PenandaTahap from './PenandaTahap';

const JUDUL = {
  selesai: 'Update Analisis selesai',
  gagal: 'Update Analisis gagal',
  dibatalkan: 'Update Analisis dibatalkan',
  dilewati: 'Update Analisis dilewati',
};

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

// Layar setelah Update Analisis berakhir (fitur_admin_pembaruan_data.md 3.3): ringkasan, review
// gagal (tautan ke Jelajah Ulasan), dan perubahan skor kantor pos/kecamatan karena run ini.
const HasilAnalisis = ({ pekerjaan, onTutup, onBukaGagal }) => {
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
      <section
        aria-label="Tahap Update Analisis"
        className="rounded-kotak border border-garis bg-putih p-[22px]"
      >
        <PenandaTahap daftar={TAHAP_ANALISIS} pekerjaan={pekerjaan} />
      </section>
      <section
        aria-labelledby="judul-hasil-analisis"
        className="flex flex-col gap-4 rounded-kotak border border-garis bg-putih p-[22px]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="judul-hasil-analisis" className="text-18 font-extrabold">
              {JUDUL[pekerjaan.status] ?? 'Update Analisis'}
              {r.mode === 'versi_lama' && ' · analisis ulang versi lama'}
            </h2>
            <p className="text-13 text-teks-2">
              {tanggalJam(pekerjaan.mulai)}
              {durasi !== null && ` · durasi ${teksDurasi(durasi)}`} · oleh{' '}
              {pekerjaan.pemicu === 'cron' ? 'Cron' : (pekerjaan.dimulai_oleh?.nama ?? 'Admin')}
              {a?.versi_model && ` · model ${a.versi_model}`}
            </p>
          </div>
          <Tombol varian="sekunder" ukuran="sedang" onClick={onTutup}>
            Kembali ke Update Analisis
          </Tombol>
        </div>

        {!berhasil && (
          <p
            role="alert"
            className="rounded-isian border border-bahaya-garis bg-peringatan px-3.5 py-3 text-14 text-peringatan-teks"
          >
            {pekerjaan.pesan_error ? `${pekerjaan.pesan_error} ` : ''}Batch yang sudah selesai tetap
            tersimpan; review lainnya diambil lagi pada Update Analisis berikutnya.
          </p>
        )}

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
              Kantor pos dan kecamatan yang skor aspeknya paling banyak berubah karena run ini
              (maks. 20).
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
      </section>
    </>
  );
};

export default HasilAnalisis;

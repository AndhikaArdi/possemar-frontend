import Tombol from '@components/Tombol';
import { tanggalJam } from '@helpers/format';
import { TAHAP_ANALISIS, teksDurasi } from '@helpers/pekerjaan';
import PenandaTahap from './PenandaTahap';
import RingkasanAnalisis from './RingkasanAnalisis';

const JUDUL = {
  selesai: 'Update Analisis selesai',
  gagal: 'Update Analisis gagal',
  dibatalkan: 'Update Analisis dibatalkan',
  dilewati: 'Update Analisis dilewati',
};

// Layar setelah Update Analisis berakhir (fitur_admin_pembaruan_data.md 3.3): ringkasan, review
// gagal (tautan ke Jelajah Ulasan), dan perubahan skor kantor pos/kecamatan karena run ini.
const HasilAnalisis = ({ pekerjaan, onTutup, onBukaGagal }) => {
  const a = pekerjaan.analisis;
  const r = pekerjaan.ringkasan ?? {};
  const durasi = pekerjaan.selesai
    ? (Date.parse(pekerjaan.selesai) - Date.parse(pekerjaan.mulai)) / 1000
    : null;
  const berhasil = pekerjaan.status === 'selesai';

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

        <RingkasanAnalisis pekerjaan={pekerjaan} onBukaGagal={onBukaGagal} />
      </section>
    </>
  );
};

export default HasilAnalisis;

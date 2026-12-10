import KartuKpi from '@admin/components/KartuKpi';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { UKURAN_BATCH_ANALISIS } from '@data/batas';
import { angka, tanggalPendek } from '@helpers/format';
import { LABEL_JENIS_PEKERJAAN } from '@helpers/pekerjaan';

const KARTU = 'flex flex-col gap-3 rounded-kotak border border-garis bg-putih p-5';

const kalimatTerakhir = (t) => {
  if (!t) return 'Belum pernah ada Update Analisis.';
  const oleh = t.pemicu === 'cron' ? 'cron' : 'admin';
  return `analisis terakhir ${tanggalPendek(t.selesai)} oleh ${oleh}${t.status === 'gagal' ? ' (gagal)' : ''}.`;
};

// Tab Update Analisis sebelum mulai (fitur_admin_pembaruan_data.md 3.1, 3.3; kanvas "Pembaruan
// Data" tab Update Analisis). Tombol tidak dirender untuk Pemantau; nonaktif saat pekerjaan lain
// berjalan, dengan keterangan pekerjaan apa yang berjalan.
const KartuSiapAnalisis = ({ antrean, lainBerjalan, bolehJalankan, onMulai }) => {
  if (antrean.isError) return <KeadaanMuat jenis="galat" onCobaLagi={() => antrean.refetch()} />;
  if (antrean.isPending) return <KeadaanMuat jenis="memuat" />;
  const a = antrean.data;
  const kosong = a.total === 0;
  const lamaTotal = a.versi_lama.reduce((s, v) => s + v.jumlah, 0);
  const nonaktif = lainBerjalan
    ? `Nonaktif: ${LABEL_JENIS_PEKERJAAN[lainBerjalan.jenis] ?? 'pekerjaan lain'} sedang berjalan.`
    : null;

  return (
    <div className="flex flex-wrap items-stretch gap-4">
      <section aria-labelledby="judul-antrean" className={`flex-[2_1_420px] ${KARTU}`}>
        <h2 id="judul-antrean" className="text-17 font-extrabold">
          Review yang perlu dianalisis
        </h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-3">
          <KartuKpi
            varian="sisip"
            label="Belum dianalisis"
            nilaiTeks={angka(a.per_alasan.belum_dianalisis)}
          />
          <KartuKpi
            varian="sisip"
            label="Teks berubah"
            nilaiTeks={angka(a.per_alasan.teks_berubah)}
          />
          <KartuKpi
            varian="sisip"
            label="Gagal sebelumnya"
            nilaiTeks={angka(a.per_alasan.gagal_sebelumnya)}
          />
        </div>
        <p className="text-13 text-teks-2">
          Total {angka(a.total)} review (Google {angka(a.per_sumber.google_maps)} · Web{' '}
          {angka(a.per_sumber.web)}) · Model aktif: {a.versi_aktif ?? 'belum ada'} ·{' '}
          {angka(a.perkiraan_batch)} batch (maks. {angka(UKURAN_BATCH_ANALISIS)} review per batch) ·{' '}
          {kalimatTerakhir(a.analisis_terakhir)}
        </p>
      </section>

      {bolehJalankan && (
        <section aria-labelledby="judul-jalankan" className={`flex-[1_1_320px] ${KARTU}`}>
          <h2 id="judul-jalankan" className="text-17 font-extrabold">
            Perbarui analisis
          </h2>
          <p className="text-14 text-teks-isi">
            Layanan ML bisa butuh sekitar 1 menit untuk bangun.
          </p>
          <Tombol
            onClick={() => onMulai('biasa')}
            disabled={Boolean(lainBerjalan) || kosong}
            lebarPenuh
          >
            Jalankan Update Analisis
          </Tombol>
          {(nonaktif || kosong) && (
            <p className="text-13 text-teks-2">
              {nonaktif ?? 'Semua review yang tampil sudah dianalisis.'}
            </p>
          )}
        </section>
      )}

      {lamaTotal > 0 && (
        <section
          aria-labelledby="judul-versi-lama"
          className="flex flex-[1_1_100%] flex-wrap items-center gap-4 rounded-kotak border border-dashed border-garis-tombol bg-putih p-5"
        >
          <div className="flex flex-[2_1_420px] flex-col gap-1.5">
            <h2 id="judul-versi-lama" className="text-17 font-extrabold">
              Hasil dari versi lama
            </h2>
            <p className="text-14 text-teks-isi">
              {angka(lamaTotal)} review masih memakai hasil versi lama dan <strong>tidak</strong>{' '}
              diulang oleh Update Analisis biasa.
            </p>
            {a.versi_lama.map((v) => (
              <p key={v.versi} className="text-13 text-teks-2">
                {v.versi} · {angka(v.jumlah)} review · perkiraan{' '}
                {angka(Math.ceil(v.jumlah / UKURAN_BATCH_ANALISIS))} batch
              </p>
            ))}
          </div>
          {bolehJalankan && (
            <div className="flex flex-[1_1_260px] flex-col gap-1.5">
              <Tombol
                varian="sekunder"
                onClick={() => onMulai('versi_lama')}
                disabled={Boolean(lainBerjalan)}
                lebarPenuh
              >
                Analisis ulang versi lama
              </Tombol>
              <p className="text-12 text-teks-2">
                {nonaktif ??
                  'Membuka konfirmasi (jumlah review, perkiraan batch), lalu berjalan sebagai Update Analisis biasa dan ikut kunci bersama.'}
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default KartuSiapAnalisis;

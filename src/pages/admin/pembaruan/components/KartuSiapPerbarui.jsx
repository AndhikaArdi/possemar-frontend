import KartuKpi from '@admin/components/KartuKpi';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { angka, tanggalJam, usd, waktuRelatif } from '@helpers/format';
import { LABEL_JENIS_PEKERJAAN, teksDurasi } from '@helpers/pekerjaan';

const RunTerakhir = ({ run }) => {
  if (!run)
    return <KartuKpi varian="sisip" label="Run terakhir yang berhasil" nilaiTeks="Belum ada" />;
  const durasi = (Date.parse(run.selesai) - Date.parse(run.mulai)) / 1000;
  const r = run.ringkasan ?? {};
  return (
    <KartuKpi
      varian="sisip"
      label="Run terakhir yang berhasil"
      nilaiTeks={waktuRelatif(run.selesai)}
      keterangan={
        `${tanggalJam(run.selesai)} · ${run.pemicu === 'cron' ? 'Cron' : (run.dimulai_oleh?.nama ?? 'Admin')}` +
        ` · durasi ${teksDurasi(durasi)} · biaya ${usd(run.biaya_usd)} · ` +
        `+${angka(r.review_baru)} baru, ${angka(r.review_berubah)} berubah, ${angka(r.review_hilang)} hilang`
      }
    />
  );
};

// Kartu "Sebelum mulai" (fitur_admin_pembaruan_data.md 2.1). Tombol tidak dirender untuk
// Pemantau; nonaktif + keterangan bila pekerjaan lain berjalan.
const KartuSiapPerbarui = ({ persiapan, lainBerjalan, bolehJalankan, onMulai }) => {
  if (persiapan.isError) {
    return <KeadaanMuat jenis="galat" onCobaLagi={() => persiapan.refetch()} />;
  }
  if (persiapan.isPending) return <KeadaanMuat jenis="memuat" />;
  const p = persiapan.data;
  return (
    <section
      aria-labelledby="judul-siap-perbarui"
      className="flex flex-col gap-4 rounded-kotak border border-garis bg-putih p-[22px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="judul-siap-perbarui" className="text-18 font-extrabold">
            Perbarui data Google Maps
          </h2>
          <p className="max-w-[640px] text-14 text-teks-2">
            Mengambil ulang ulasan semua kantor pos di daftar target lewat Apify. Database baru
            berubah di tahap menyimpan, jadi run yang gagal di tengah tidak mengubah apa pun.
          </p>
        </div>
        {bolehJalankan && (
          <div className="flex flex-col items-end gap-1">
            <Tombol onClick={onMulai} disabled={Boolean(lainBerjalan)}>
              Perbarui Data
            </Tombol>
            {lainBerjalan && (
              <p className="text-12 text-teks-2">
                Menunggu {LABEL_JENIS_PEKERJAAN[lainBerjalan.jenis] ?? 'pekerjaan lain'} selesai.
              </p>
            )}
          </div>
        )}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
        <RunTerakhir run={p.run_terakhir} />
        <KartuKpi
          varian="sisip"
          label="Kantor pos di daftar target"
          nilaiTeks={angka(p.target_aktif)}
          keterangan="Target aktif; diubah di Kantor Pos & Target"
        />
        <KartuKpi
          varian="sisip"
          label="Jeda 24 jam"
          nilaiTeks={p.jeda_lewat ? 'Sudah lewat' : 'Belum lewat'}
          keterangan={
            p.jeda_lewat
              ? 'Perbarui Data boleh dijalankan.'
              : `Boleh lagi mulai ${tanggalJam(p.boleh_mulai_pada)}; admin bisa tetap menjalankan dengan centang di dialog.`
          }
        />
        <KartuKpi
          varian="sisip"
          label="Perkiraan run otomatis berikutnya"
          nilaiTeks={p.run_otomatis_berikutnya ? tanggalJam(p.run_otomatis_berikutnya) : '–'}
          keterangan={
            p.run_otomatis_berikutnya
              ? 'Run cron terakhir + 14 hari (perkiraan)'
              : 'Jadwal diatur di cron-job.org'
          }
        />
      </div>
    </section>
  );
};

export default KartuSiapPerbarui;

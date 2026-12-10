import KartuKpi from '@admin/components/KartuKpi';
import Tombol from '@components/Tombol';
import { angka, tanggalJam, usd } from '@helpers/format';
import { TAHAP_PERBARUI, teksDurasi } from '@helpers/pekerjaan';
import PenandaTahap from './PenandaTahap';
import TempatDitahan from './TempatDitahan';

const JUDUL = {
  selesai: 'Perbarui Data selesai',
  gagal: 'Perbarui Data gagal',
  dibatalkan: 'Perbarui Data dibatalkan',
  dilewati: 'Perbarui Data dilewati',
};

// Layar setelah Perbarui Data berakhir (fitur_admin_pembaruan_data.md 2.4)
const HasilPerbarui = ({
  pekerjaan,
  ditahan,
  bolehJalankan,
  kunciBerjalan,
  onTutup,
  onKeAnalisis,
}) => {
  const r = pekerjaan.ringkasan ?? {};
  const durasi = pekerjaan.selesai
    ? (Date.parse(pekerjaan.selesai) - Date.parse(pekerjaan.mulai)) / 1000
    : null;
  const banding = pekerjaan.banding_run_sebelumnya;
  const perluAnalisis = (r.review_baru ?? 0) + (r.review_berubah ?? 0);
  const berhasil = pekerjaan.status === 'selesai';

  return (
    <>
      <section
        aria-label="Tahap Perbarui Data"
        className="rounded-kotak border border-garis bg-putih p-[22px]"
      >
        <PenandaTahap daftar={TAHAP_PERBARUI} pekerjaan={pekerjaan} />
      </section>
      <section
        aria-labelledby="judul-hasil-perbarui"
        className="flex flex-col gap-4 rounded-kotak border border-garis bg-putih p-[22px]"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="judul-hasil-perbarui" className="text-18 font-extrabold">
              {JUDUL[pekerjaan.status] ?? 'Perbarui Data'}
            </h2>
            <p className="text-13 text-teks-2">
              {tanggalJam(pekerjaan.mulai)}
              {durasi !== null && ` · durasi ${teksDurasi(durasi)}`} · oleh{' '}
              {pekerjaan.pemicu === 'cron' ? 'Cron' : (pekerjaan.dimulai_oleh?.nama ?? 'Admin')}
            </p>
          </div>
          <Tombol varian="sekunder" ukuran="sedang" onClick={onTutup}>
            Kembali ke Perbarui Data
          </Tombol>
        </div>

        {!berhasil && (
          <p
            role="alert"
            className="rounded-isian border border-bahaya-garis bg-peringatan px-3.5 py-3 text-14 text-peringatan-teks"
          >
            {pekerjaan.pesan_error ? `${pekerjaan.pesan_error} ` : ''}Database tidak berubah oleh
            run ini.
          </p>
        )}

        {berhasil && (
          <>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
              <KartuKpi varian="sisip" label="Review baru" nilaiTeks={`+${angka(r.review_baru)}`} />
              <KartuKpi varian="sisip" label="Berubah teks" nilaiTeks={angka(r.review_berubah)} />
              <KartuKpi
                varian="sisip"
                label="Tidak muncul lagi"
                nilaiTeks={angka(r.review_hilang)}
              />
              <KartuKpi varian="sisip" label="Tempat ditahan" nilaiTeks={angka(r.ditahan)} />
              <KartuKpi
                varian="sisip"
                label="Biaya akhir"
                nilaiTeks={usd(pekerjaan.biaya_usd)}
                keterangan={
                  pekerjaan.batas_biaya_usd
                    ? `dari batas ${usd(pekerjaan.batas_biaya_usd)}`
                    : undefined
                }
              />
            </div>
            {banding && (
              <p className="text-13 text-teks-2">
                Run sebelumnya: +{angka(banding.review_baru)} baru, {angka(banding.review_hilang)}{' '}
                hilang, biaya {usd(banding.biaya_usd)}.
              </p>
            )}
            <TempatDitahan
              pekerjaanId={pekerjaan.id}
              daftar={ditahan}
              bolehJalankan={bolehJalankan}
              kunciBerjalan={kunciBerjalan}
            />
            {perluAnalisis > 0 && (
              <p className="rounded-isian border border-info-garis bg-info px-4 py-3 text-14 text-info-teks">
                Langkah berikutnya:{' '}
                <button type="button" onClick={onKeAnalisis} className="font-bold underline">
                  jalankan Update Analisis untuk {angka(perluAnalisis)} review baru atau berubah
                </button>
                .
              </p>
            )}
          </>
        )}
      </section>
    </>
  );
};

export default HasilPerbarui;

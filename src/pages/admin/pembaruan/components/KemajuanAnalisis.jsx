import Tombol from '@components/Tombol';
import { UKURAN_BATCH_ANALISIS } from '@data/batas';
import { angka, desimal } from '@helpers/format';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import { TAHAP_ANALISIS, jamWib, teksSisa } from '@helpers/pekerjaan';
import { useBatalkanPekerjaan } from '@hooks/data/admin/pekerjaan';
import { useSekarang } from '@hooks/useSekarang';
import KotakKemajuan from './KotakKemajuan';
import PenandaTahap from './PenandaTahap';
import PeringatanKemajuan from './PeringatanKemajuan';
import TautanNotifikasi from './TautanNotifikasi';

const persen = (a, b) => (b ? (a / b) * 100 : 0);
const sisaSingkat = (detik) =>
  detik === null || detik === undefined
    ? null
    : detik < 60
      ? '< 1 menit'
      : `≈ ${angka(Math.round(detik / 60))} menit`;

const kalimatPosisi = (p, a, detikBangun) => {
  if (p.tahap === 'membangunkan_ml') {
    return `Membangunkan layanan ML (sekitar 1 menit) · ${angka(detikBangun)} detik.`;
  }
  if (p.tahap === 'mengambil') {
    return `Mengambil ${angka(a?.review_total ?? p.jumlah_target)} review yang perlu dianalisis.`;
  }
  if (p.tahap === 'menghitung_statistik') {
    return 'Semua batch selesai. Statistik kantor pos dan kecamatan sedang dihitung ulang.';
  }
  if (!a) return 'Update Analisis sedang berjalan.';
  const sekarang = Math.min(a.batch_total, a.batch_selesai + 1);
  const sisa = teksSisa(a.perkiraan_sisa_detik);
  return (
    <>
      <strong>
        Batch {angka(sekarang)} dari {angka(a.batch_total)}
      </strong>{' '}
      sedang dikirim ke layanan ML. {angka(a.review_selesai)} dari {angka(a.review_total)} review
      selesai{sisa ? `; perkiraan ${sisa} lagi` : ''}.
    </>
  );
};

// Layar kemajuan Update Analisis (fitur_admin_pembaruan_data.md 3.2). "Hentikan paksa" hanya
// saat macet dan hanya untuk Admin/Superuser.
const KemajuanAnalisis = ({ pekerjaan, diperbaruiPada, bolehJalankan }) => {
  const sekarang = useSekarang(1000);
  const batalkan = useBatalkanPekerjaan();
  const a = pekerjaan.analisis;
  const detikLalu = Math.max(0, Math.round((sekarang - diperbaruiPada) / 1000));
  const mulaiBangun = Date.parse(pekerjaan.tahap_mulai?.membangunkan_ml ?? pekerjaan.mulai);
  const detikBangun = Math.max(0, Math.round((sekarang - mulaiBangun) / 1000));
  const bangun = pekerjaan.tahap === 'membangunkan_ml';

  const hentikan = async () => {
    const ya = await konfirmasi({
      judul: 'Hentikan paksa pekerjaan ini?',
      teks: 'Pekerjaan tidak memberi kabar lebih dari 10 menit. Pekerjaan ditandai gagal dan kunci dibuka. Batch yang sudah selesai tetap tersimpan.',
      ya: 'Hentikan paksa',
      bahaya: true,
    });
    if (!ya) return;
    await batalkan.mutateAsync({ id: pekerjaan.id, paksa: true });
    beritahu.info('Pekerjaan dihentikan paksa.');
  };

  return (
    <>
      <section
        aria-label="Tahap Update Analisis"
        className="rounded-kotak border border-garis bg-putih p-[22px]"
      >
        <PenandaTahap daftar={TAHAP_ANALISIS} pekerjaan={pekerjaan} />
      </section>

      <section
        aria-labelledby="judul-analisis-berjalan"
        className="flex flex-col gap-4 rounded-kotak border border-garis bg-putih p-[22px]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="judul-analisis-berjalan" className="text-18 font-extrabold">
            {a?.mode === 'versi_lama' ? 'Analisis ulang versi lama berjalan' : 'Analisis berjalan'}
          </h2>
          <p className="text-13 text-teks-2">
            Dimulai {jamWib(pekerjaan.mulai)} oleh{' '}
            {pekerjaan.pemicu === 'cron' ? 'Cron' : (pekerjaan.dimulai_oleh?.nama ?? 'Admin')}
            {a?.versi_model && ` · model ${a.versi_model}`} · diperbarui {detikLalu} detik lalu
          </p>
        </div>

        <p className="text-16 leading-normal" aria-live="polite">
          {kalimatPosisi(pekerjaan, a, detikBangun)}
        </p>

        {pekerjaan.macet && (
          <PeringatanKemajuan>
            Pekerjaan ini tidak memberi kabar lebih dari 10 menit dan dianggap macet. Cron
            berikutnya akan melanjutkannya, atau hentikan paksa.
          </PeringatanKemajuan>
        )}

        <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
          <KotakKemajuan
            label="Batch"
            nilai={a ? `${angka(a.batch_selesai)} / ${angka(a.batch_total)}` : '–'}
            persen={persen(a?.batch_selesai, a?.batch_total)}
            keterangan={`maks. ${angka(UKURAN_BATCH_ANALISIS)} review per batch`}
          />
          <KotakKemajuan
            label="Review selesai"
            nilai={a ? `${angka(a.review_selesai)} / ${angka(a.review_total)}` : '–'}
            persen={persen(a?.review_selesai, a?.review_total)}
            keterangan={
              sisaSingkat(a?.perkiraan_sisa_detik)
                ? `perkiraan sisa ${sisaSingkat(a.perkiraan_sisa_detik)}`
                : undefined
            }
          />
          <KotakKemajuan
            label="Gagal"
            nilai={angka(a?.gagal ?? 0)}
            keterangan="diambil lagi pada pemicu berikutnya"
          />
          <KotakKemajuan
            label="Jalur aturan"
            nilai={angka(a?.jalur_aturan ?? 0)}
            keterangan="teks tanpa huruf Latin/angka"
          />
          <KotakKemajuan
            label="Waktu per batch"
            nilai={a?.rata_detik_per_batch ? `${desimal(a.rata_detik_per_batch, 1)} dtk` : '–'}
            keterangan="rata-rata, termasuk jaringan"
          />
          <KotakKemajuan
            label="Layanan ML"
            nilai={bangun ? 'Bangun…' : 'Aktif'}
            keterangan={a?.versi_model ? `versi ${a.versi_model}` : 'menunggu GET /health'}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {bolehJalankan && pekerjaan.macet && (
            <Tombol varian="garisBahaya" onClick={hentikan} memproses={batalkan.isPending}>
              Hentikan paksa
            </Tombol>
          )}
          <TautanNotifikasi />
        </div>
      </section>
    </>
  );
};

export default KemajuanAnalisis;

import { angka, usd, waktuRelatif } from '@helpers/format';
import { teksDurasi, teksSisa } from '@helpers/pekerjaan';

const teksSisaSingkat = (detik) => {
  if (detik === null || detik === undefined) return '–';
  return detik < 60 ? '< 1 menit' : `≈ ${angka(Math.round(detik / 60))} menit`;
};

const AMBANG_BIAYA = 0.8; // peringatan pada 80% batas (fitur_admin_pembaruan_data.md 2.2)
const AMBANG_MACET_MENIT = 5;

const Kotak = ({ label, nilai, persen, warnaBatang = 'bg-data-positif', keterangan }) => (
  <div className="flex min-w-0 flex-col gap-1 rounded-isian border border-garis bg-gading px-4 py-3.5">
    <p className="text-13 text-teks-2">{label}</p>
    <p className="text-[26px] leading-tight font-extrabold tracking-tight tabular-nums">{nilai}</p>
    {persen !== undefined && (
      <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-garis-pemisah">
        <span
          className={`block h-full rounded-full ${warnaBatang}`}
          style={{ width: `${Math.min(100, Math.max(0, persen))}%` }}
        />
      </span>
    )}
    {keterangan && <p className="text-12 text-teks-2">{keterangan}</p>}
  </div>
);

const Peringatan = ({ children }) => (
  <p
    role="alert"
    className="rounded-isian border border-kuning-garis bg-kuning px-3.5 py-2.5 text-14 text-kuning-teks"
  >
    {children}
  </p>
);

const kalimatPosisi = (p, s) => {
  if (p.tahap === 'menyiapkan') {
    return `Menyiapkan run Apify untuk ${angka(p.jumlah_target)} kantor pos.`;
  }
  if (p.tahap === 'mengunduh') return 'Run Apify selesai. Hasil run sedang diunduh.';
  if (p.tahap === 'memvalidasi') return 'Hasil sedang diperiksa (Place ID dan review).';
  if (p.tahap === 'menyimpan' && p.kemajuan) {
    return `Menyimpan per kantor pos: ${angka(p.kemajuan.selesai)} dari ${angka(p.kemajuan.total)} tempat disimpan.`;
  }
  if (!s) return 'Apify sedang berjalan.';
  if (!s.terakhir_masuk) return 'Apify sedang mengambil ulasan; belum ada kantor pos yang selesai.';
  const sisa = s.tempat_total - s.tempat_selesai;
  const perkiraan = teksSisa(s.perkiraan_sisa_detik);
  return (
    `${angka(s.tempat_selesai)} dari ${angka(s.tempat_total)} kantor pos sudah selesai di-scrape. ` +
    `Tempat terakhir: ${s.terakhir_masuk.kantor.nama} (${waktuRelatif(s.terakhir_masuk.pada)}).` +
    (sisa > 0
      ? ` Sisa ${angka(sisa)} kantor pos${perkiraan ? `, perkiraan ${perkiraan} lagi` : ''}.`
      : '')
  );
};

// Isi kartu "Scraping di Apify" (fitur_admin_pembaruan_data.md 2.2). Angka biaya dari laporan
// Apify (backend), lama berjalan dihitung di browser dari `apify.mulai`.
const KartuScraping = ({ pekerjaan, pratinjau, sekarang }) => {
  const s = pekerjaan.scraping;
  const apify = s?.apify;
  const mulai = Date.parse(apify?.mulai ?? pekerjaan.mulai);
  const berjalanDetik = Math.max(0, (sekarang - mulai) / 1000);
  const batasWaktu = apify?.timeout_detik ?? null;
  const biaya = pekerjaan.biaya_usd ?? 0;
  const batasBiaya = pekerjaan.batas_biaya_usd;
  const rasioBiaya = batasBiaya ? biaya / batasBiaya : 0;
  const sisaDetik = s?.perkiraan_sisa_detik;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-15 text-teks" aria-live="polite">
        {kalimatPosisi(pekerjaan, s)}
      </p>

      {s?.tanpa_kemajuan_menit >= AMBANG_MACET_MENIT && (
        <Peringatan>
          Belum ada kemajuan {angka(s.tanpa_kemajuan_menit)} menit terakhir; Apify masih berstatus{' '}
          {apify?.status ?? 'RUNNING'}.
        </Peringatan>
      )}
      {rasioBiaya >= AMBANG_BIAYA && (
        <Peringatan>
          Biaya sudah {angka(rasioBiaya * 100)}% dari batas {usd(batasBiaya)}. Perilaku run saat
          batas tercapai mengikuti Apify; tempat yang belum selesai akan berstatus tidak
          dikembalikan.
        </Peringatan>
      )}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
        <Kotak
          label="Kantor pos selesai"
          nilai={s ? `${angka(s.tempat_selesai)} / ${angka(s.tempat_total)}` : '–'}
          persen={s?.tempat_total ? (s.tempat_selesai / s.tempat_total) * 100 : 0}
          keterangan={
            s ? `${angka(s.tempat_total - s.tempat_selesai)} menunggu` : 'Menunggu run dimulai'
          }
        />
        <Kotak
          label="Ulasan terambil"
          nilai={angka(s?.ulasan_terambil ?? 0)}
          keterangan={
            s?.tempat_selesai
              ? `rata-rata ${angka(s.ulasan_terambil / s.tempat_selesai)} per kantor pos`
              : 'Dihitung saat kantor pos selesai'
          }
        />
        <Kotak
          label="Kecepatan · perkiraan sisa"
          nilai={teksSisaSingkat(sisaDetik)}
          keterangan={
            s?.kecepatan_per_menit
              ? `${angka(s.kecepatan_per_menit)} tempat/menit (perkiraan)`
              : 'Perkiraan muncul setelah beberapa tempat selesai'
          }
        />
        <Kotak
          label="Lama berjalan"
          nilai={teksDurasi(berjalanDetik)}
          persen={batasWaktu ? (berjalanDetik / batasWaktu) * 100 : undefined}
          warnaBatang="bg-emas"
          keterangan={
            batasWaktu ? `dari batas waktu run ${angka(batasWaktu / 60)} menit` : undefined
          }
        />
        <Kotak
          label="Biaya berjalan"
          nilai={usd(biaya)}
          persen={rasioBiaya * 100}
          warnaBatang={rasioBiaya >= AMBANG_BIAYA ? 'bg-data-negatif' : 'bg-emas'}
          keterangan={batasBiaya ? `dari batas ${usd(batasBiaya)} · peringatan di 80%` : undefined}
        />
        <Kotak
          label="Pratinjau perubahan"
          nilai={`+${angka(pratinjau.baru)} · ${angka(pratinjau.hilang)} hilang`}
          keterangan={`${angka(pratinjau.berubah)} teks berubah · ${angka(pratinjau.ditahan)} tempat akan ditahan`}
        />
      </div>

      {apify?.pesan && (
        <p className="rounded-isian border border-garis bg-gading px-4 py-3 text-13">
          <span className="mr-2 text-teks-2">Pesan actor</span>
          <code className="font-mono text-teks">{apify.pesan}</code>
        </p>
      )}
    </div>
  );
};

export default KartuScraping;

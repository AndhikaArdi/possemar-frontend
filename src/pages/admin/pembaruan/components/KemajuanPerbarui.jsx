import { useState } from 'react';
import Tombol from '@components/Tombol';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import { TAHAP_PERBARUI, jamWib } from '@helpers/pekerjaan';
import { useBatalkanPekerjaan, useLogPekerjaan } from '@hooks/data/admin/pekerjaan';
import { useSekarang } from '@hooks/useSekarang';
import KartuScraping from './KartuScraping';
import PenandaTahap from './PenandaTahap';

const WARNA_LINIMASA = { info: 'bg-data-positif', peringatan: 'bg-emas', galat: 'bg-bahaya' };
const BISA_DIBATALKAN = ['menyiapkan', 'scraping'];

const Linimasa = ({ daftar }) => (
  <div className="flex flex-col gap-2">
    <h3 className="text-15 font-extrabold">Linimasa</h3>
    <ol className="flex flex-col gap-2">
      {[...daftar].reverse().map((l) => (
        <li key={`${l.pada}-${l.teks}`} className="flex items-start gap-3 text-14">
          <time dateTime={l.pada} className="w-11 shrink-0 text-teks-2 tabular-nums">
            {jamWib(l.pada)}
          </time>
          <span
            aria-hidden="true"
            className={`mt-1.5 size-2 shrink-0 rounded-full ${WARNA_LINIMASA[l.jenis] ?? WARNA_LINIMASA.info}`}
          />
          <span className={l.jenis === 'galat' ? 'text-bahaya' : 'text-teks'}>{l.teks}</span>
        </li>
      ))}
    </ol>
  </div>
);

const Lipat = ({ judul, onBuka, children }) => (
  <details
    className="group rounded-isian border border-garis bg-putih"
    onToggle={(e) => onBuka?.(e.currentTarget.open)}
  >
    <summary className="cursor-pointer list-none px-4 py-3 text-14 font-bold">
      <span aria-hidden="true" className="mr-2 inline-block group-open:rotate-90">
        ▸
      </span>
      {judul}
    </summary>
    <div className="border-t border-garis px-4 py-3 text-13">{children}</div>
  </details>
);

const PanelLog = ({ pekerjaanId }) => {
  const [buka, setBuka] = useState(false);
  const log = useLogPekerjaan(buka ? pekerjaanId : null, {
    refetchInterval: buka ? 10_000 : false,
  });
  return (
    <Lipat judul="Log ringkas Apify" onBuka={setBuka}>
      {log.isPending && <p className="text-teks-2">Memuat log…</p>}
      {log.isError && <p className="text-bahaya">Log belum bisa dimuat.</p>}
      {log.data && (
        <pre className="max-h-64 overflow-auto font-mono text-12 whitespace-pre-wrap text-teks-isi">
          {log.data.baris.length ? log.data.baris.join('\n') : 'Belum ada baris log.'}
        </pre>
      )}
    </Lipat>
  );
};

const BarisTeknis = ({ label, children }) => (
  <div className="flex gap-3">
    <dt className="w-28 shrink-0 text-teks-2">{label}</dt>
    <dd className="min-w-0 font-mono break-all">{children ?? '–'}</dd>
  </div>
);

const DetailTeknis = ({ apify }) => (
  <Lipat judul="Detail teknis run">
    <dl className="flex flex-col gap-1.5">
      <BarisTeknis label="ID run">{apify?.run_id}</BarisTeknis>
      <BarisTeknis label="Build actor">{apify?.build}</BarisTeknis>
      <BarisTeknis label="Memori">{apify?.memori_mb && `${apify.memori_mb} MB`}</BarisTeknis>
      <BarisTeknis label="Mulai">{apify?.mulai && jamWib(apify.mulai)}</BarisTeknis>
    </dl>
    {apify?.url_konsol && (
      <a
        href={apify.url_konsol}
        target="_blank"
        rel="noreferrer"
        className="mt-2 inline-block font-bold text-sogan underline"
      >
        Buka di konsol Apify
      </a>
    )}
  </Lipat>
);

// Layar kemajuan Perbarui Data (fitur_admin_pembaruan_data.md 2.2). Tombol batal dan panel log
// tidak dirender untuk Pemantau.
const KemajuanPerbarui = ({ pekerjaan, pratinjau, diperbaruiPada, bolehJalankan }) => {
  const sekarang = useSekarang(1000);
  const batalkan = useBatalkanPekerjaan();
  const apify = pekerjaan.scraping?.apify;
  const detikLalu = Math.max(0, Math.round((sekarang - diperbaruiPada) / 1000));
  const bisaDibatalkan = BISA_DIBATALKAN.includes(pekerjaan.tahap);
  const izinNotifikasi = typeof Notification !== 'undefined' ? Notification.permission : null;
  const [mintaIzin, setMintaIzin] = useState(izinNotifikasi === 'default');

  const hentikan = async (paksa) => {
    const ya = await konfirmasi(
      paksa
        ? {
            judul: 'Hentikan paksa pekerjaan ini?',
            teks: 'Pekerjaan tidak memberi kabar lebih dari 10 menit. Pekerjaan ditandai gagal, run Apify dibatalkan bila masih ada, dan kunci dibuka.',
            ya: 'Hentikan paksa',
            bahaya: true,
          }
        : {
            judul: 'Batalkan scraping?',
            teks: 'Run Apify dihentikan dan database tidak berubah. Biaya yang sudah terpakai tetap tercatat.',
            ya: 'Batalkan scraping',
            bahaya: true,
          },
    );
    if (!ya) return;
    await batalkan.mutateAsync({ id: pekerjaan.id, ...(paksa ? { paksa: true } : {}) });
    beritahu.info(paksa ? 'Pekerjaan dihentikan paksa.' : 'Perbarui Data dibatalkan.');
  };

  return (
    <>
      <section
        aria-label="Tahap Perbarui Data"
        className="rounded-kotak border border-garis bg-putih p-[22px]"
      >
        <PenandaTahap daftar={TAHAP_PERBARUI} pekerjaan={pekerjaan} />
      </section>

      <section
        aria-labelledby="judul-scraping"
        className="flex flex-col gap-4 rounded-kotak border border-garis bg-putih p-[22px]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="judul-scraping" className="text-18 font-extrabold">
            Scraping di Apify
          </h2>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-13 text-teks-2">
            <span>
              Dimulai {jamWib(pekerjaan.mulai)} oleh{' '}
              {pekerjaan.pemicu === 'cron' ? 'Cron' : (pekerjaan.dimulai_oleh?.nama ?? 'Admin')}
            </span>
            {apify?.status && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-kuning px-2.5 py-0.5 text-12 font-bold text-kuning-teks">
                <span aria-hidden="true" className="size-2 rounded-full bg-emas" />
                {apify.status}
              </span>
            )}
            <span>diperbarui {detikLalu} detik lalu</span>
          </p>
        </div>

        <KartuScraping pekerjaan={pekerjaan} pratinjau={pratinjau} sekarang={sekarang} />

        <div className="grid gap-5 lg:grid-cols-[1fr_minmax(320px,0.8fr)]">
          <Linimasa daftar={pekerjaan.linimasa ?? []} />
          <div className="flex flex-col gap-3">
            <DetailTeknis apify={apify} />
            {bolehJalankan && <PanelLog pekerjaanId={pekerjaan.id} />}
            {bolehJalankan && (
              <div className="flex flex-wrap gap-2">
                {pekerjaan.macet ? (
                  <Tombol
                    varian="garisBahaya"
                    onClick={() => hentikan(true)}
                    memproses={batalkan.isPending}
                  >
                    Hentikan paksa
                  </Tombol>
                ) : (
                  bisaDibatalkan && (
                    <Tombol
                      varian="garisBahaya"
                      onClick={() => hentikan(false)}
                      memproses={batalkan.isPending}
                    >
                      Batalkan scraping
                    </Tombol>
                  )
                )}
              </div>
            )}
            {mintaIzin && (
              <button
                type="button"
                className="self-start text-13 font-bold text-sogan underline"
                onClick={async () => {
                  await Notification.requestPermission();
                  setMintaIzin(false);
                }}
              >
                Beri tahu saya lewat notifikasi browser saat selesai
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default KemajuanPerbarui;

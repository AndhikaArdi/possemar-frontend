import { useState } from 'react';
import TabelData from '@admin/components/TabelData';
import KeadaanMuat from '@components/KeadaanMuat';
import Lencana from '@components/Lencana';
import { angka, desimal } from '@helpers/format';
import {
  angkaPerubahan,
  jamWib,
  pendekkanPlaceId,
  perluPerhatian,
  ringkasPerubahan,
  statusTempat,
  urutkanTempat,
} from '@helpers/pekerjaan';

const BATAS_MENUNGGU = 5;
const BARU_SAJA_MS = 60_000;

const SARINGAN = [
  { nilai: 'semua', label: 'Semua', cocok: () => true },
  { nilai: 'masuk', label: 'Terambil', cocok: (b) => b.status !== 'menunggu' },
  { nilai: 'menunggu', label: 'Menunggu', cocok: (b) => b.status === 'menunggu' },
  { nilai: 'perhatian', label: 'Perlu perhatian', cocok: perluPerhatian },
];

const lamaBaru = (lama, baru, format = angka) =>
  `${lama === null || lama === undefined ? '–' : format(lama)} → ${baru === null || baru === undefined ? '…' : format(baru)}`;

const tandaAngka = (n, warna) =>
  n === null || n === undefined ? (
    <span className="text-teks-2">–</span>
  ) : (
    <span className={`font-bold ${n > 0 ? warna : 'text-teks-2'}`}>
      {n > 0 && warna === 'text-data-positif' ? `+${angka(n)}` : angka(n)}
    </span>
  );

const buatKolom = (tahap, waktuServer) => [
  {
    kunci: 'waktu',
    judul: 'Waktu',
    isi: (b) => {
      if (!b.terambil_pada) return <span className="text-teks-2">–</span>;
      const baru = waktuServer - Date.parse(b.terambil_pada) < BARU_SAJA_MS;
      return <span className="text-teks-2">{baru ? 'baru saja' : jamWib(b.terambil_pada)}</span>;
    },
  },
  {
    kunci: 'kantor',
    judul: 'Kantor pos · Place ID',
    isi: (b) => (
      <span className="flex flex-col">
        <span className="font-bold">{b.kantor.nama}</span>
        <code className="font-mono text-11 text-teks-2" title={b.place_id}>
          {pendekkanPlaceId(b.place_id)}
        </code>
      </span>
    ),
  },
  {
    kunci: 'status',
    judul: 'Status',
    isi: (b) => {
      const s = statusTempat(b, tahap);
      return <Lencana warna={s.warna}>{s.label}</Lencana>;
    },
  },
  {
    kunci: 'google',
    judul: 'Ulasan Google',
    rata: 'kanan',
    isi: (b) => lamaBaru(b.ulasan_google_lama, b.ulasan_google_baru),
  },
  {
    kunci: 'terambil',
    judul: 'Terambil',
    rata: 'kanan',
    isi: (b) =>
      b.ulasan_terambil === null ? (
        <span className="text-teks-2">–</span>
      ) : (
        <span title={b.ulasan_terambil === 500 ? 'Tepat 500: batas maxReviews' : undefined}>
          {angka(b.ulasan_terambil)}
          {b.ulasan_terambil === 500 && (
            <span className="block text-11 text-teks-2">tepat 500</span>
          )}
        </span>
      ),
  },
  {
    kunci: 'baru',
    judul: 'Baru',
    rata: 'kanan',
    isi: (b) => tandaAngka(angkaPerubahan(b).baru, 'text-data-positif'),
  },
  {
    kunci: 'berubah',
    judul: 'Berubah',
    rata: 'kanan',
    isi: (b) => tandaAngka(angkaPerubahan(b).berubah, 'text-teks'),
  },
  {
    kunci: 'hilang',
    judul: 'Hilang',
    rata: 'kanan',
    isi: (b) => tandaAngka(angkaPerubahan(b).hilang, 'text-peringatan-teks-2'),
  },
  {
    kunci: 'skor',
    judul: 'Skor Google',
    rata: 'kanan',
    isi: (b) => lamaBaru(b.skor_google_lama, b.skor_google_baru, (v) => desimal(v, 1)),
  },
  {
    kunci: 'pesan',
    judul: 'Catatan',
    kelas: 'min-w-48 text-13 text-teks-isi',
    isi: (b) => b.pesan ?? '',
  },
];

// Tabel langsung per Place ID (fitur_admin_pembaruan_data.md 2.3–2.4). Baris yang baru masuk di
// atas + "baru saja"; baris menunggu dipotong ke 5 agar posisi proses tetap terlihat.
const TabelTempatLangsung = ({ tempat, tahap, berjalan }) => {
  const [saringan, setSaringan] = useState('semua');
  const [semuaMenunggu, setSemuaMenunggu] = useState(false);

  if (tempat.isError) return <KeadaanMuat jenis="galat" onCobaLagi={() => tempat.refetch()} />;
  if (tempat.isPending) return <KeadaanMuat jenis="memuat" />;

  const daftar = urutkanTempat(tempat.data.baris);
  const waktuServer = Date.parse(tempat.data.waktu_server);
  const total = ringkasPerubahan(daftar);
  const cocok = daftar.filter(SARINGAN.find((s) => s.nilai === saringan).cocok);
  const menunggu = cocok.filter((b) => b.status === 'menunggu');
  const potong = !semuaMenunggu && menunggu.length > BATAS_MENUNGGU;
  const tampil = potong
    ? [...cocok.filter((b) => b.status !== 'menunggu'), ...menunggu.slice(0, BATAS_MENUNGGU)]
    : cocok;
  const akhir = !berjalan || tahap === 'menyimpan';

  return (
    <section
      aria-labelledby="judul-tempat-langsung"
      className="flex flex-col gap-3 rounded-kotak border border-garis bg-putih pt-[22px]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-[22px]">
        <h2 id="judul-tempat-langsung" className="text-18 font-extrabold">
          {berjalan ? 'Tempat yang sudah di-scrape (langsung)' : 'Hasil per kantor pos'}
        </h2>
        <p className="text-13 text-teks-2">
          {berjalan
            ? 'Baris baru muncul di atas saat tiap kantor pos selesai · pratinjau, belum disimpan'
            : 'Angka akhir setelah menyimpan'}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-[22px]">
        <div role="group" aria-label="Saring tabel" className="flex flex-wrap gap-2">
          {SARINGAN.map((s) => {
            const jumlah = daftar.filter(s.cocok).length;
            const aktif = s.nilai === saringan;
            return (
              <button
                key={s.nilai}
                type="button"
                aria-pressed={aktif}
                onClick={() => setSaringan(s.nilai)}
                className={`rounded-full border px-3.5 py-1.5 text-13 font-bold ${aktif ? 'border-gelap bg-gelap text-putih' : 'border-garis-tombol bg-putih text-teks hover:bg-gading'}`}
              >
                {s.label} {angka(jumlah)}
              </button>
            );
          })}
        </div>
        <p className="text-13 text-teks-2">
          {akhir ? 'Total' : 'Pratinjau total'}:{' '}
          <b className="text-data-positif">+{angka(total.baru)} baru</b> ·{' '}
          <b className="text-teks">{angka(total.berubah)} berubah</b> ·{' '}
          <b className="text-peringatan-teks-2">{angka(total.hilang)} hilang</b> ·{' '}
          <b className="text-kuning-teks">
            {angka(total.ditahan)} {akhir ? 'ditahan' : 'akan ditahan'}
          </b>
        </p>
      </div>
      <TabelData
        judul="Kantor pos dalam run ini"
        kolom={buatKolom(tahap, waktuServer)}
        baris={tampil}
        kunciBaris={(b) => b.kantor.id}
        kelasBaris={(b) =>
          b.terambil_pada && waktuServer - Date.parse(b.terambil_pada) < BARU_SAJA_MS
            ? 'bg-kuning/40'
            : b.status === 'menunggu'
              ? 'text-teks-2'
              : ''
        }
        kosong="Tidak ada kantor pos untuk saringan ini."
        catatan={
          potong ? (
            <button
              type="button"
              onClick={() => setSemuaMenunggu(true)}
              className="font-bold text-sogan underline"
            >
              … {angka(menunggu.length - BATAS_MENUNGGU)} kantor pos lain masih menunggu (tampilkan)
            </button>
          ) : undefined
        }
      />
    </section>
  );
};

export default TabelTempatLangsung;

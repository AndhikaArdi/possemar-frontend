import { useState } from 'react';
import BatangSentimen from '@admin/components/BatangSentimen';
import ChipAspek from '@admin/components/ChipAspek';
import GrafikTren from '@admin/components/GrafikTren';
import Heatmap from '@admin/components/Heatmap';
import KartuKpi from '@admin/components/KartuKpi';
import KartuUlasanAdmin from '@admin/components/KartuUlasanAdmin';
import ProfilAspek from '@admin/components/ProfilAspek';
import TabelData from '@admin/components/TabelData';
import TeksPerubahan from '@admin/components/TeksPerubahan';
import { ASPEK, labelPendekAspek } from '@data/aspek';
import { KECAMATAN } from '@data/kecamatan';
import { teksNilai, urutkanDenganKurang } from '@helpers/angkaAdmin';
import { angka } from '@helpers/format';
import { useSisiAdmin } from '@hooks/useSisiAdmin';

// SEMENTARA (dihapus di 6.18): halaman dev untuk melihat komponen angka admin (langkah 6.2)
// dengan data karangan. Tidak ikut build produksi (rute dibungkus import.meta.env.DEV).

// Angka semu yang stabil: sama setiap kali halaman dibuka
const semu = (a, b) => ((a * 73 + b * 151 + a * b * 17) % 66) + 24;

// Rata-rata kota semu per aspek (55–74)
const rataKota = (j) => ((j * 37 + 11) % 20) + 55;

const HEATMAP = KECAMATAN.map((k) => ({
  id: k.id,
  nama: k.nama,
  aspek: ASPEK.map((a, j) => ({
    aspek: a.kode,
    skor: semu(k.id, j),
    n: (k.id + j) % 7 === 0 ? 3 : 10 + ((k.id * 7 + j * 3) % 60),
  })),
}));

const SEBUTAN = ASPEK.map((a, j) => {
  const negatif = 40 + ((j * 53) % 300);
  const positif = 120 + ((j * 97) % 500);
  const netral = 20 + ((j * 29) % 90);
  return { aspek: a.kode, positif, netral, negatif, n: positif + netral + negatif };
}).sort((a, b) => b.negatif / b.n - a.negatif / a.n);

const BULAN = [
  '2025-12',
  '2026-01',
  '2026-02',
  '2026-03',
  '2026-04',
  '2026-05',
  '2026-06',
  '2026-07',
  '2026-08',
  '2026-09',
  '2026-10',
  '2026-11',
];

const TREN = BULAN.map((bulan, i) => ({
  bulan,
  sebagian: i === 0,
  jumlah_ulasan: 180 + ((i * 47) % 160),
  n: i === 3 ? 4 : 60 + i * 9,
  persen_negatif: i === 3 ? null : 28 + ((i * 7) % 12),
  positif: 30 + ((i * 13) % 40),
  netral: 6 + (i % 5),
  negatif: 40 + ((i * 17) % 50),
}));

const KANTOR = [
  {
    id: 1,
    nama: 'Kantor Pos B',
    kecamatan: 'Semarang Tengah',
    rating: 3.2,
    ulasan: 412,
    negatif: 46,
    perubahan: 6,
  },
  {
    id: 2,
    nama: 'Kantor Pos D',
    kecamatan: 'Pedurungan',
    rating: 2.8,
    ulasan: 188,
    negatif: 44,
    perubahan: 9,
  },
  {
    id: 3,
    nama: 'Kantor Pos K',
    kecamatan: 'Gayamsari',
    rating: 3.4,
    ulasan: 97,
    negatif: 39,
    perubahan: -1,
  },
  {
    id: 4,
    nama: 'Kantor Pos S',
    kecamatan: 'Gayamsari',
    rating: 3.9,
    ulasan: 78,
    negatif: 19,
    perubahan: 0,
  },
  {
    id: 5,
    nama: 'Kantor Pos R',
    kecamatan: 'Genuk',
    rating: 4.8,
    ulasan: 3,
    negatif: null,
    perubahan: null,
  },
];

const ULASAN = [
  {
    id: 1,
    kantor: { id: 2, nama: 'Kantor Pos D' },
    sumber: 'google_maps',
    rating: 1,
    teks: 'Parkirnya sempit dan antrean lama sekali. [contoh karangan]',
    tanggal_ulasan: new Date(Date.now() - 2 * 864e5).toISOString(),
    aspek: [
      { aspek: 'fasilitas_parkir', sentimen: 'negative' },
      { aspek: 'waktu_tunggu_antrean', sentimen: 'negative' },
    ],
  },
  {
    id: 2,
    kantor: { id: 3, nama: 'Kantor Pos K' },
    sumber: 'web',
    rating: 4,
    teks: 'Petugasnya ramah, tapi motor harus parkir di pinggir jalan. [contoh karangan]',
    tanggal_ulasan: new Date(Date.now() - 9 * 864e5).toISOString(),
    aspek: [
      { aspek: 'pelayanan_petugas_staf', sentimen: 'positive' },
      { aspek: 'fasilitas_parkir', sentimen: 'negative' },
      { aspek: 'lainnya', sentimen: 'neutral' },
    ],
  },
];

const Bagian = ({ judul, children }) => (
  <section className="flex flex-col gap-4 rounded-kotak border border-garis bg-putih p-6">
    <h2 className="text-18 font-extrabold">{judul}</h2>
    {children}
  </section>
);

const KOLOM_KANTOR = [
  { kunci: 'nama', judul: 'Kantor pos', utama: true, urut: true },
  { kunci: 'kecamatan', judul: 'Kecamatan' },
  {
    kunci: 'rating',
    judul: 'Rating',
    rata: 'kanan',
    urut: true,
    isi: (b) => teksNilai(b.rating, 'rating'),
  },
  { kunci: 'ulasan', judul: 'Ulasan', rata: 'kanan', urut: true, isi: (b) => angka(b.ulasan) },
  {
    kunci: 'negatif',
    judul: '% negatif',
    rata: 'kanan',
    urut: true,
    isi: (b) => teksNilai(b.negatif, 'persen') ?? '–',
  },
  {
    kunci: 'perubahan',
    judul: 'vs periode lalu',
    rata: 'kanan',
    isi: (b) =>
      b.perubahan === null ? '–' : <TeksPerubahan perubahan={b.perubahan} jenis="persen" />,
  },
];

const ContohAngkaAdmin = () => {
  useSisiAdmin();
  const [kecamatan, setKecamatan] = useState(9);
  const [sel, setSel] = useState(null);
  const [urut, setUrut] = useState({ kunci: 'negatif', arah: 'turun' });
  const [kantor, setKantor] = useState(null);

  const ubahUrut = (kunci) =>
    setUrut((u) => ({ kunci, arah: u.kunci === kunci && u.arah === 'turun' ? 'naik' : 'turun' }));
  const urutan = urutkanDenganKurang(KANTOR, (b) => b[urut.kunci], urut.arah);
  const cukup = urutan.filter((b) => b.ulasan >= 5);
  const kurang = urutan.filter((b) => b.ulasan < 5);
  const pilihan = HEATMAP.find((h) => h.id === kecamatan);

  return (
    <main className="mx-auto flex max-w-[1240px] flex-col gap-6 px-6 py-8 text-teks">
      <h1 className="text-28 font-extrabold">Contoh komponen angka admin (sementara)</h1>
      <p className="text-14 text-teks-2">Semua angka di halaman ini karangan.</p>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        <KartuKpi
          label="Rating rata-rata"
          angka={{ nilai: 3.62, n: 4812, perubahan: 0.1 }}
          jenis="rating"
          keterangan="dari 4.812 ulasan tampil"
        />
        <KartuKpi
          label="Ulasan dalam periode"
          angka={{ nilai: 4812, n: 4812, perubahan: 214 }}
          jenis="jumlah"
          keterangan="Google 4.506 · Web 306"
        />
        <KartuKpi
          label="% sebutan negatif"
          angka={{ nilai: 38.2, n: 6930, perubahan: 3 }}
          jenis="persen"
          akhiranPerubahan=""
          tampilArah
          keterangan="dari 6.930 sebutan aspek"
        />
        <KartuKpi
          label="Kantor pos dengan data cukup"
          nilaiTeks="61 / 74"
          keterangan="13 masih data kurang · minimal 5 ulasan"
        />
        <KartuKpi
          label="Skor (data kurang)"
          angka={{ nilai: 47, n: 4, perubahan: -6 }}
          jenis="skor"
          keterangan="dari 4 sebutan"
        />
      </div>

      <Bagian judul="BatangSentimen — Aspek paling bermasalah">
        <ul className="flex flex-col gap-3">
          {SEBUTAN.map((s) => (
            <li
              key={s.aspek}
              className="grid grid-cols-[10rem_1fr_7rem] items-center gap-4 text-14"
            >
              <span>{labelPendekAspek(s.aspek)}</span>
              <BatangSentimen {...s} label={labelPendekAspek(s.aspek)} />
              <span className="text-right text-13 text-teks-2">
                <b className="text-peringatan-teks-2">
                  {Math.round((s.negatif / s.n) * 100)}% negatif
                </b>{' '}
                · {angka(s.n)}
              </span>
            </li>
          ))}
        </ul>
      </Bagian>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bagian judul="GrafikTren — batang + garis (Maret: n < 5)">
          <GrafikTren
            judul="Tren bulanan"
            titik={TREN}
            garis={{ kunci: 'persen_negatif', label: '% sebutan negatif', maks: 60 }}
            batang={{ kunci: 'jumlah_ulasan', label: 'Jumlah ulasan' }}
            catatan="Ulasan Google diambil maksimal 500 terbaru per kantor pos dan bertambah hanya saat Perbarui Data dijalankan; data bulan-bulan lama bisa kurang lengkap."
          />
        </Bagian>
        <Bagian judul="GrafikTren — tumpuk sentimen + garis ringkas">
          <GrafikTren judul="Sentimen per bulan" titik={TREN} tumpuk />
          <GrafikTren
            judul="% negatif 12 bulan"
            titik={TREN}
            garis={{ kunci: 'persen_negatif', label: '% negatif' }}
            ringkas
          />
        </Bagian>
      </div>

      <Bagian judul="Heatmap kecamatan × aspek (klik nama atau sel)">
        <p className="text-13 text-teks-2" aria-live="polite">
          Terpilih: {pilihan?.nama}
          {sel && ` · sel ${labelPendekAspek(sel.aspek)}`}
        </p>
        <Heatmap
          judul="Heatmap kecamatan × aspek"
          baris={HEATMAP}
          terpilih={kecamatan}
          onPilihBaris={setKecamatan}
          onPilihSel={setSel}
        />
      </Bagian>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bagian judul={`ProfilAspek — Kec. ${pilihan?.nama}`}>
          <ProfilAspek
            judul="Skor aspek"
            baris={pilihan.aspek.map((a, j) => ({ ...a, pembanding: rataKota(j) }))}
          />
        </Bagian>
        <Bagian judul="KartuUlasanAdmin dan ChipAspek">
          <div>
            {ULASAN.map((u) => (
              <KartuUlasanAdmin key={u.id} ulasan={u} />
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <KartuUlasanAdmin ulasan={ULASAN[0]} varian="kotak" tampilAspek={false} />
            <div className="flex flex-wrap content-start items-start gap-2">
              <ChipAspek aspek="fasilitas_parkir" sentimen="negative" />
              <ChipAspek aspek="pelayanan_petugas_staf" sentimen="positive" />
              <ChipAspek aspek="fasilitas_parkir" sentimen="neutral" />
              <ChipAspek tanpaAspek />
            </div>
          </div>
        </Bagian>
      </div>

      <Bagian judul="TabelData (urut, baris bisa dibuka, kelompok Data kurang)">
        <TabelData
          judul="Kantor pos"
          kolom={KOLOM_KANTOR}
          baris={cukup}
          barisKurang={kurang}
          judulKurang="Data kurang (kurang dari 5 ulasan dalam periode) · tidak diurutkan bersama"
          urut={urut}
          onUrut={ubahUrut}
          onPilihBaris={(b) => setKantor(b.nama)}
          catatan={`Menampilkan ${KANTOR.length} kantor pos contoh${kantor ? ` · dibuka: ${kantor}` : ''}`}
        />
      </Bagian>
    </main>
  );
};

export default ContohAngkaAdmin;

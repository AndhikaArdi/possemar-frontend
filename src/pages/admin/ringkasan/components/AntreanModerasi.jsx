import { angka } from '@helpers/format';

const BUTIR = [
  { kunci: 'laporan_ulasan', label: 'Laporan ulasan' },
  { kunci: 'laporan_tempat', label: 'Laporan data tempat' },
  { kunci: 'laporan_saran', label: 'Laporan & Saran belum dibalas' },
  { kunci: 'ulasan_diedit', label: 'Diedit setelah disembunyikan' },
];

// "Antrean moderasi" (2 no. 8, Admin/Superuser; A-21 `antrean` null untuk Pemantau): yang belum
// ditinjau atau belum dibalas, bukan 7 hari terakhir ([DIPUTUSKAN 2026-11-22])
const AntreanModerasi = ({ antrean, onBuka }) => (
  <section
    aria-labelledby="judul-antrean-moderasi"
    className="flex min-w-0 flex-[2_1_360px] flex-col gap-2.5 rounded-kotak border border-garis bg-putih p-5"
  >
    <h2 id="judul-antrean-moderasi" className="text-17 font-extrabold">
      Antrean moderasi
    </h2>
    <p className="text-13 text-teks-2">Belum ditinjau atau belum dibalas.</p>
    {BUTIR.map((b) => (
      <button
        key={b.kunci}
        type="button"
        onClick={onBuka}
        className="flex min-h-12 items-center justify-between rounded-isian border border-garis px-3.5 text-left hover:bg-gading"
      >
        <span className="text-14 font-semibold">{b.label}</span>
        <strong className="text-18 tabular-nums">{angka(antrean[b.kunci])}</strong>
      </button>
    ))}
  </section>
);

export default AntreanModerasi;

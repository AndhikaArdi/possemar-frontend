import TabelData from '@admin/components/TabelData';
import Lencana from '@components/Lencana';
import Tombol from '@components/Tombol';
import { cariKecamatan } from '@data/kecamatan';
import { angka, tanggalPendek } from '@helpers/format';
import { pendekkanPlaceId, statusTempat } from '@helpers/pekerjaan';

const Target = ({ target }) => {
  if (!target) return <span className="text-13 text-teks-2">Bukan target</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-13">
      <span
        aria-hidden="true"
        className={`size-2.5 rounded-full ${target.aktif ? 'bg-data-positif' : 'bg-garis-isian'}`}
      />
      {target.aktif ? 'Aktif' : 'Nonaktif'}
    </span>
  );
};

// Tabel Kantor Pos & Target (2; kanvas): nama + Place ID, kecamatan, status, target, jam
// operasional, laporan 30 hari, terakhir di-scrape, hasil scrape terakhir, tindakan. Nama dan
// "Ubah" membuka panel (onUbah); Sembunyikan/Munculkan lewat induk.
const TabelKantorTarget = ({ baris, onUbah, onSembunyikan, onMunculkan, memprosesMunculkan }) => {
  const kolom = [
    {
      kunci: 'nama',
      judul: 'Kantor pos · Place ID',
      utama: true,
      isi: (b) => (
        <span className="flex flex-col">
          {b.nama}
          <span className="font-mono text-12 font-normal text-teks-2">
            {b.target ? pendekkanPlaceId(b.target.place_id) : 'tanpa Place ID'}
          </span>
        </span>
      ),
    },
    {
      kunci: 'kecamatan',
      judul: 'Kecamatan',
      isi: (b) =>
        b.kecamatan_id === null ? (
          <strong className="text-peringatan-teks-2">Tanpa kecamatan</strong>
        ) : (
          cariKecamatan(b.kecamatan_id)?.nama
        ),
    },
    {
      kunci: 'status',
      judul: 'Status',
      isi: (b) =>
        b.disembunyikan ? (
          <Lencana warna="gelap">Disembunyikan</Lencana>
        ) : (
          <Lencana warna="biru">Tampil</Lencana>
        ),
    },
    { kunci: 'target', judul: 'Target', isi: (b) => <Target target={b.target} /> },
    {
      kunci: 'jam',
      judul: 'Jam operasional',
      isi: (b) =>
        b.jam_terbaca ? (
          <span className="text-13">Terbaca</span>
        ) : (
          <strong className="text-13 text-peringatan-teks-2">Gagal diparse</strong>
        ),
    },
    {
      kunci: 'laporan',
      judul: 'Laporan 30 hr',
      rata: 'kanan',
      isi: (b) => <strong>{angka(b.laporan_30_hari)}</strong>,
    },
    {
      kunci: 'scrape',
      judul: 'Terakhir di-scrape',
      kelas: 'text-13',
      isi: (b) => (b.terakhir_discrape_pada ? tanggalPendek(b.terakhir_discrape_pada) : '–'),
    },
    {
      kunci: 'hasil',
      judul: 'Hasil scrape terakhir',
      kelas: 'text-13',
      isi: (b) =>
        b.hasil_scrape_terakhir ? statusTempat({ status: b.hasil_scrape_terakhir }).label : '–',
    },
    {
      kunci: 'tindakan',
      judul: 'Tindakan',
      isi: (b) => (
        <span className="flex gap-1.5">
          <Tombol
            varian="sekunder"
            ukuran="kecil"
            onClick={() => onUbah(b.id)}
            aria-label={`Ubah data ${b.nama}`}
          >
            Ubah
          </Tombol>
          {b.disembunyikan ? (
            <Tombol
              varian="sekunder"
              ukuran="kecil"
              onClick={() => onMunculkan(b)}
              disabled={memprosesMunculkan}
              aria-label={`Munculkan ${b.nama}`}
            >
              Munculkan
            </Tombol>
          ) : (
            <Tombol
              varian="garisBahaya"
              ukuran="kecil"
              onClick={() => onSembunyikan(b)}
              aria-label={`Sembunyikan ${b.nama}`}
            >
              Sembunyikan
            </Tombol>
          )}
        </span>
      ),
    },
  ];

  return (
    <TabelData
      judul="Kantor pos dan target"
      kolom={kolom}
      baris={baris}
      onPilihBaris={(b) => onUbah(b.id)}
      kosong="Tidak ada kantor pos yang cocok."
      catatan="Kantor pos tidak bisa dihapus dari web. Kantor pos yang tutup disembunyikan; ulasannya tetap tersimpan."
    />
  );
};

export default TabelKantorTarget;

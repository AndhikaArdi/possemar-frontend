import TabelData from '@admin/components/TabelData';
import TeksPerubahan from '@admin/components/TeksPerubahan';
import { cariKecamatan } from '@data/kecamatan';
import { angka } from '@helpers/format';

// Satu tabel kantor pos terendah/tertinggi (2; maks. 10 baris dari A-24, urut skor_urut backend,
// minimal 5 sebutan). Kolom Perubahan = selisih skor dari periode lalu. kelasSkor: warna kolom skor.
const TabelKantorAspek = ({ judul, baris, kelasSkor, onBuka }) => {
  const kolom = [
    { kunci: 'no', judul: '#', kelas: 'w-8 text-teks-2' },
    { kunci: 'nama', judul: 'Kantor pos', utama: true },
    {
      kunci: 'kecamatan',
      judul: 'Kecamatan',
      isi: (b) => cariKecamatan(b.kecamatan_id)?.nama ?? '–',
      kelas: 'text-teks-2',
    },
    {
      kunci: 'skor',
      judul: 'Skor',
      rata: 'kanan',
      isi: (b) => angka(b.skor),
      kelas: `font-extrabold ${kelasSkor}`,
    },
    { kunci: 'n', judul: 'Sebutan', rata: 'kanan', isi: (b) => angka(b.n), kelas: 'text-teks-2' },
    {
      kunci: 'perubahan',
      judul: 'Perubahan',
      rata: 'kanan',
      isi: (b) =>
        b.perubahan === null ? (
          <span className="text-teks-2">–</span>
        ) : (
          <TeksPerubahan perubahan={b.perubahan} jenis="skor" className="text-13" />
        ),
    },
  ];
  return (
    <section className="flex min-w-0 flex-[1_1_420px] flex-col gap-1 rounded-kotak border border-garis bg-putih p-5">
      <h2 className="text-17 font-extrabold">{judul}</h2>
      <p className="mb-2 text-13 text-teks-2">
        Minimal 5 sebutan · diurutkan dengan rata-rata berbobot · Perubahan = dari periode lalu
      </p>
      <TabelData
        judul={judul}
        kolom={kolom}
        baris={baris.map((b, i) => ({ ...b, no: i + 1 }))}
        onPilihBaris={(b) => onBuka(b.id)}
        kosong="Belum ada kantor pos dengan minimal 5 sebutan aspek ini."
      />
    </section>
  );
};

export default TabelKantorAspek;

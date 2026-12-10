import TabelData from '@admin/components/TabelData';
import TeksPerubahan from '@admin/components/TeksPerubahan';
import Lencana from '@components/Lencana';
import { labelPendekAspek } from '@data/aspek';
import { cariKecamatan } from '@data/kecamatan';
import { TEKS_DATA_KURANG, teksNilai } from '@helpers/angkaAdmin';
import { angka, tanggalPendek } from '@helpers/format';
import { URUT_KANTOR, penandaKantor } from '@helpers/kantorAdmin';
import { teksDiAtas, warnaSkorData } from '@helpers/warnaData';

const BATAS_NEGATIF_TEBAL = 40; // kanvas: % negatif ≥ 40 ditulis oranye tua

const SelSkor = ({ s }) => {
  const teks = teksNilai(s?.skor, 'skor', s?.n);
  if (teks === null) return <span className="text-12 text-teks-2">{TEKS_DATA_KURANG}</span>;
  const latar = warnaSkorData(s.skor);
  return (
    <span
      className="inline-flex min-w-10 justify-center rounded-label px-2 py-0.5 font-bold"
      style={{ backgroundColor: latar, color: teksDiAtas(latar) }}
    >
      {teks}
    </span>
  );
};

// Tabel daftar kantor pos (fitur_admin_analisis_kantor.md 1). Urutan dari backend (A-25); kepala
// kolom yang bisa diurutkan memanggil onUrut(nilai `urut`). Data kurang di kelompok bawah.
const TabelKantor = ({ baris, barisKurang, aspek, urut, total, onUrut, onBuka }) => {
  const u = URUT_KANTOR.find((x) => x.nilai === urut);
  const kolom = [
    {
      kunci: 'nama',
      judul: 'Kantor pos',
      utama: true,
      urut: true,
      isi: (b) => (
        <span className="flex flex-col gap-1">
          {b.nama}
          {penandaKantor(b.penanda).length > 0 && (
            <span className="flex flex-wrap gap-1 font-normal">
              {penandaKantor(b.penanda).map((t) => (
                <Lencana key={t.kunci} warna={t.warna}>
                  {t.label}
                </Lencana>
              ))}
            </span>
          )}
        </span>
      ),
    },
    {
      kunci: 'kecamatan',
      judul: 'Kecamatan',
      isi: (b) => cariKecamatan(b.kecamatan_id)?.nama ?? '–',
    },
    {
      kunci: 'rating',
      judul: 'Rating',
      rata: 'kanan',
      urut: true,
      isi: (b) => teksNilai(b.rating_rata.nilai, 'rating', b.rating_rata.n) ?? '–',
    },
    {
      kunci: 'ulasan',
      judul: 'Ulasan (periode)',
      rata: 'kanan',
      urut: true,
      isi: (b) => angka(b.jumlah_ulasan),
    },
    {
      kunci: 'negatif',
      judul: '% negatif',
      rata: 'kanan',
      urut: true,
      isi: (b) => {
        const teks = teksNilai(b.persen_negatif.nilai, 'persen', b.persen_negatif.n);
        if (teks === null) return '–';
        return b.persen_negatif.nilai >= BATAS_NEGATIF_TEBAL ? (
          <strong className="text-peringatan-teks-2">{teks}</strong>
        ) : (
          teks
        );
      },
    },
    {
      kunci: 'skor',
      judul: labelPendekAspek(aspek),
      urut: true,
      isi: (b) => <SelSkor s={b.skor_aspek} />,
    },
    {
      kunci: 'perubahan',
      judul: 'vs periode lalu',
      rata: 'kanan',
      isi: (b) =>
        b.persen_negatif.perubahan === null ? (
          '–'
        ) : (
          <TeksPerubahan
            perubahan={b.persen_negatif.perubahan}
            jenis="persen"
            className="text-13"
          />
        ),
    },
    {
      kunci: 'diperbarui',
      judul: 'Data diperbarui',
      kelas: 'text-13 text-teks-2',
      isi: (b) => (b.terakhir_discrape_pada ? tanggalPendek(b.terakhir_discrape_pada) : '–'),
    },
  ];
  const jumlah = baris.length + barisKurang.length;
  return (
    <section className="overflow-hidden rounded-kotak border border-garis bg-putih">
      <TabelData
        judul="Daftar kantor pos"
        kolom={kolom}
        baris={baris}
        barisKurang={barisKurang}
        judulKurang="Data kurang (kurang dari 5 sebutan dalam periode) · tidak diurutkan bersama"
        urut={u ? { kunci: u.kolom, arah: u.arah } : null}
        onUrut={(kunci) => {
          const pilihan = URUT_KANTOR.find((x) => x.kolom === kunci);
          if (pilihan) onUrut(pilihan.nilai);
        }}
        onPilihBaris={(b) => onBuka(b.id)}
        kosong="Tidak ada kantor pos yang cocok."
        catatan={`Menampilkan ${angka(jumlah)} dari ${angka(total)} kantor pos · tekan nama untuk membuka detail`}
      />
    </section>
  );
};

export default TabelKantor;

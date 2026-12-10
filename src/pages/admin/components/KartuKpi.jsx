import { TEKS_DATA_KURANG, teksNilai } from '@helpers/angkaAdmin';
import TeksPerubahan from './TeksPerubahan';

const VARIAN = {
  // Baris KPI Ringkasan: kartu putih sendiri
  kartu: 'rounded-kotak border border-garis bg-putih px-5 py-[18px]',
  // Di dalam kartu lain (Analisis per Aspek, detail kantor pos): kotak gading
  sisip: 'rounded-isian border border-garis bg-gading px-4 py-3.5',
};

// Kartu angka utama. `angka` = objek Angka {nilai, n, perubahan} (bentuk_respons_admin.md 2.2).
// Di bawah batas minimal → "Data kurang" + n, tanpa angka dan tanpa perubahan.
// `nilaiTeks` dipakai untuk nilai yang sudah dirangkai halaman (mis. "61 / 74", "46 · 51").
const KartuKpi = ({
  label,
  angka,
  jenis = 'jumlah',
  nilaiTeks,
  akhiranPerubahan = 'dari periode lalu',
  tampilArah = false,
  keterangan,
  varian = 'kartu',
}) => {
  const teks = nilaiTeks ?? teksNilai(angka?.nilai, jenis, angka?.n);
  const kurang = teks === null;
  return (
    <div className={`flex min-w-0 flex-col gap-1 ${VARIAN[varian]}`}>
      <p className="text-13 text-teks-2">{label}</p>
      {kurang ? (
        <p className="text-18 font-extrabold text-teks-2">{TEKS_DATA_KURANG}</p>
      ) : (
        <p
          className={`font-extrabold tracking-tight tabular-nums ${varian === 'kartu' ? 'text-[28px] leading-tight' : 'text-[26px] leading-tight'}`}
        >
          {teks}
        </p>
      )}
      {!kurang && angka && (
        <TeksPerubahan
          perubahan={angka.perubahan}
          jenis={jenis}
          akhiran={akhiranPerubahan}
          tampilArah={tampilArah}
          className="text-13"
        />
      )}
      {keterangan && <p className="text-12 text-teks-2">{keterangan}</p>}
    </div>
  );
};

export default KartuKpi;

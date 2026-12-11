import { useState } from 'react';
import GrafikTren from '@admin/components/GrafikTren';
import KolomPilihan from '@components/KolomPilihan';
import { ASPEK } from '@data/aspek';

const PILIHAN = [
  { nilai: '', label: 'Semua aspek' },
  ...ASPEK.map((a) => ({ nilai: a.kode, label: a.labelPendek })),
];

// "Tren bulanan" (2 no. 3): % sebutan negatif dan jumlah ulasan per bulan, dua panel bersumbu
// sendiri (Q3 6.6, sama dengan grafik Riwayat), pilihan aspek, keterangan batas 500 ulasan Google
const TrenBulanan = ({ tren }) => {
  const [aspek, setAspek] = useState('');
  const titik = aspek ? (tren.per_aspek[aspek] ?? []) : tren.semua;
  const label = PILIHAN.find((p) => p.nilai === aspek)?.label ?? 'Semua aspek';
  return (
    <section
      aria-labelledby="judul-tren-bulanan"
      className="flex min-w-0 flex-[3_1_520px] flex-col gap-3 rounded-kotak border border-garis bg-putih p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="judul-tren-bulanan" className="text-17 font-extrabold">
          Tren bulanan
        </h2>
        <KolomPilihan
          label="Aspek"
          gayaLabel="samping"
          pilihan={PILIHAN}
          value={aspek}
          onChange={(e) => setAspek(e.target.value)}
        />
      </div>
      <GrafikTren
        judul={`% sebutan negatif per bulan · ${label}`}
        titik={titik}
        garis={{ kunci: 'persen_negatif', label: '% sebutan negatif' }}
        tinggi={170}
      />
      <GrafikTren
        judul={`Jumlah ulasan per bulan · ${label}`}
        titik={titik}
        batang={{ kunci: 'jumlah_ulasan', label: 'Jumlah ulasan' }}
        tinggi={120}
        catatan="Ulasan Google diambil maksimal 500 terbaru per kantor pos dan bertambah hanya saat Perbarui Data dijalankan; bulan-bulan lama bisa kurang lengkap."
      />
    </section>
  );
};

export default TrenBulanan;

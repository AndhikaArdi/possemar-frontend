import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { bacaParamCetak } from '@helpers/ekspor';
import { pesanGalat } from '@helpers/notifikasi';
import { useEksporData } from '@hooks/data/admin/analitik';
import { useSiapCetak } from '@hooks/useSiapCetak';
import { useSisiAdmin } from '@hooks/useSisiAdmin';
import LaporanCetak from './components/LaporanCetak';

// Halaman cetak PDF (A10; fitur_admin_ekspor.md 3, 5, 7 no. 2): dibuka di tab baru dari dialog
// Ekspor, tanpa sidebar. Data A-28 sekali; tombol cetak aktif (dan window.print() dipanggil)
// hanya setelah data dirender, font dimuat, dan grafik tergambar. Judul dokumen = nama berkas,
// sehingga "Simpan sebagai PDF" memakai nama PosSemar_<cakupan>_<periode>_<tanggal>.pdf.
const CetakLaporan = () => {
  useSisiAdmin();
  const [cari] = useSearchParams();
  const p = bacaParamCetak(cari);
  const data = useEksporData(p?.params ?? {}, { enabled: p !== null, staleTime: Infinity });
  const d = data.data;
  const siap = useSiapCetak(Boolean(d));
  const nama = d?.info.nama_berkas ?? null;

  useEffect(() => {
    if (!nama) return undefined;
    const lama = document.title;
    document.title = nama;
    return () => {
      document.title = lama;
    };
  }, [nama]);

  return (
    <div className="min-h-screen bg-krem text-14 text-teks tabular-nums print:bg-putih">
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-garis bg-putih px-5 py-3 print:hidden">
        <div className="flex min-w-0 flex-col">
          <p className="text-14 font-bold">Pratinjau PDF (A4){nama ? ` · ${nama}.pdf` : ''}</p>
          <p className="text-12 text-teks-2">
            Di dialog cetak pilih tujuan “Simpan sebagai PDF” dan ukuran kertas A4.
          </p>
        </div>
        <Tombol onClick={() => window.print()} disabled={!siap}>
          {siap ? 'Cetak / Simpan sebagai PDF' : 'Menyiapkan grafik…'}
        </Tombol>
      </div>
      <main
        id="konten-utama"
        data-siap-cetak={siap ? 'ya' : 'tidak'}
        className="lembar-a4 mx-auto my-6 bg-putih shadow-dialog print:m-0 print:shadow-none"
      >
        {p === null && (
          <p role="alert" className="text-14">
            Alamat cetak tidak lengkap. Buat laporan lagi dari tombol Ekspor di dashboard.
          </p>
        )}
        {data.isError && (
          <KeadaanMuat
            jenis="galat"
            pesan={pesanGalat(data.error)}
            onCobaLagi={() => data.refetch()}
          />
        )}
        {p && data.isPending && <KeadaanMuat jenis="memuat" baris={8} />}
        {d && <LaporanCetak data={d} bagian={p.bagian} />}
      </main>
    </div>
  );
};

export default CetakLaporan;

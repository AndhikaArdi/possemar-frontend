import ChipAspek from '@admin/components/ChipAspek';
import { labelAlasanLaporan } from '@data/laporan';
import { angka, tanggalPendek } from '@helpers/format';

const KOTAK = 'rounded-isian border border-garis bg-gading p-2.5';

const teksAnalisis = (a) => {
  if (!a) return 'Belum dianalisis';
  const kapan =
    a.status === 'gagal' ? 'analisis gagal' : `dianalisis ${tanggalPendek(a.dianalisis_pada)}`;
  return `${a.label_source} · ${a.versi_analisis} · ${kapan}`;
};

// Bagian tengah panel ulasan: hasil model (hanya baca: chip aspek + sumber label, versi, waktu)
// lalu dua kotak angka: ditandai membantu dan dilaporkan (+ rincian alasan). laporan null =
// backend tidak mengirim (Pemantau, bentuk_respons_admin.md 9 no. 5).
const RincianUlasan = ({ aspek, analisis, membantu, laporan }) => {
  const perAlasan = Object.entries(laporan?.per_alasan ?? {}).filter(([, n]) => n > 0);
  return (
    <>
      <div className="flex flex-col gap-2 border-t border-garis-pemisah pt-3">
        <span className="text-12 font-bold text-teks-2">Hasil model (hanya baca)</span>
        <div className="flex flex-wrap gap-1.5">
          {aspek.length > 0 ? (
            aspek.map((a) => <ChipAspek key={a.aspek} aspek={a.aspek} sentimen={a.sentimen} />)
          ) : (
            <ChipAspek tanpaAspek />
          )}
        </div>
        <span className="text-12 text-teks-2">{teksAnalisis(analisis)}</span>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div className={KOTAK}>
          <div className="text-12 text-teks-2">Ditandai membantu</div>
          <div className="text-[18px] font-extrabold">{angka(membantu)}</div>
        </div>
        {laporan && (
          <div className={KOTAK}>
            <div className="text-12 text-teks-2">Dilaporkan</div>
            <div className="text-[18px] font-extrabold">
              {laporan.jumlah ? `${angka(laporan.jumlah)} laporan` : 'Tidak ada'}
            </div>
            {perAlasan.length > 0 && (
              <ul className="mt-1 text-12 text-teks-isi">
                {perAlasan.map(([kode, n]) => (
                  <li key={kode}>
                    {labelAlasanLaporan(kode) ?? kode}: {angka(n)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default RincianUlasan;

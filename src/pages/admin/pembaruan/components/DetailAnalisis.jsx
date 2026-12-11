import { useBatchLangsung } from '@hooks/data/admin/pekerjaan';
import DistribusiRun from './DistribusiRun';
import RingkasanAnalisis from './RingkasanAnalisis';
import TabelBatch from './TabelBatch';

// Detail satu Update Analisis di Riwayat (fitur_admin_pembaruan_data.md 4): ringkasan, review
// gagal, perubahan skor, tabel batch, dan distribusi aspek run itu. Versi model di kepala detail.
const DetailAnalisis = ({ pekerjaan, onBukaGagal }) => {
  const batch = useBatchLangsung(pekerjaan.id);
  const a = pekerjaan.analisis;
  return (
    <>
      <RingkasanAnalisis pekerjaan={pekerjaan} onBukaGagal={onBukaGagal} />
      <div className="flex flex-wrap items-start gap-4">
        <TabelBatch batch={batch} />
        <DistribusiRun distribusi={a?.distribusi ?? []} reviewSelesai={a?.review_selesai ?? 0} />
      </div>
    </>
  );
};

export default DetailAnalisis;

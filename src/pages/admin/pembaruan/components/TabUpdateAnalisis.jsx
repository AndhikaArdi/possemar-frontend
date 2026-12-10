import { useEffect, useState } from 'react';
import KeadaanMuat from '@components/KeadaanMuat';
import { sudahBerakhir } from '@helpers/pekerjaan';
import {
  useAntreanAnalisis,
  useBatchLangsung,
  useDetailPekerjaan,
  useMuatSaatBerakhir,
  useTerbaruLangsung,
} from '@hooks/data/admin/pekerjaan';
import { useJudulPekerjaan } from '@hooks/useJudulPekerjaan';
import { usePekerjaanAktif } from '@hooks/usePekerjaanAktif';
import { useSesiAdminStore } from '@stores/sesiAdmin';
import BannerKunci from './BannerKunci';
import DampakKantor from './DampakKantor';
import DialogJalankanAnalisis from './DialogJalankanAnalisis';
import DistribusiRun from './DistribusiRun';
import HasilAnalisis from './HasilAnalisis';
import KartuSiapAnalisis from './KartuSiapAnalisis';
import KemajuanAnalisis from './KemajuanAnalisis';
import ReviewTerbaru from './ReviewTerbaru';
import TabelBatch from './TabelBatch';

// Tab Update Analisis. Sama dengan tab Perbarui Data, keadaan dibaca dari server:
// - ada pekerjaan analisis berjalan (A-75) → id-nya ditaruh di URL, layar kemajuan;
// - ?pekerjaan=<id> analisis yang sudah berakhir → layar hasil;
// - selain itu → kartu antrean + tombol (nonaktif bila pekerjaan lain berjalan).
const TabUpdateAnalisis = ({ idPekerjaan, onBukaPekerjaan, onBukaUlasanGagal }) => {
  const peran = useSesiAdminStore((s) => s.admin?.peran);
  const bolehJalankan = peran === 'admin' || peran === 'superuser';
  const [dialog, setDialog] = useState(null);
  const aktif = usePekerjaanAktif({ cepat: true });
  const pekerjaanAktif = aktif.data ?? null;
  const aktifAnalisis = pekerjaanAktif?.jenis === 'analisis' ? pekerjaanAktif : null;
  const idTampil = aktifAnalisis?.id ?? idPekerjaan;
  const detail = useDetailPekerjaan(idTampil);
  const antrean = useAntreanAnalisis({ staleTime: 0 });

  const pekerjaan = detail.data?.jenis === 'analisis' ? detail.data : null;
  const berjalan = Boolean(pekerjaan) && !sudahBerakhir(pekerjaan);
  const batch = useBatchLangsung(pekerjaan?.id ?? null, { berjalan });
  const terbaru = useTerbaruLangsung(pekerjaan?.id ?? null, { berjalan });
  useMuatSaatBerakhir(antrean.refetch, berjalan);
  useJudulPekerjaan(pekerjaan, 'Update Analisis');

  useEffect(() => {
    if (aktifAnalisis && aktifAnalisis.id !== idPekerjaan) onBukaPekerjaan(aktifAnalisis.id);
  }, [aktifAnalisis, idPekerjaan, onBukaPekerjaan]);

  const tidakAda = !aktifAnalisis && detail.error?.kode === 'TIDAK_DITEMUKAN';
  useEffect(() => {
    if (tidakAda) onBukaPekerjaan(null);
  }, [tidakAda, onBukaPekerjaan]);

  if (aktif.isError) return <KeadaanMuat jenis="galat" onCobaLagi={() => aktif.refetch()} />;
  if (aktif.isPending || (idTampil && detail.isPending && !tidakAda)) {
    return <KeadaanMuat jenis="memuat" />;
  }

  const lainBerjalan = pekerjaanAktif && !aktifAnalisis ? pekerjaanAktif : null;
  const a = pekerjaan?.analisis;

  return (
    <div className="flex flex-col gap-5">
      {pekerjaanAktif && <BannerKunci pekerjaan={pekerjaanAktif} />}

      {berjalan && (
        <KemajuanAnalisis
          pekerjaan={pekerjaan}
          diperbaruiPada={detail.dataUpdatedAt}
          bolehJalankan={bolehJalankan}
        />
      )}
      {pekerjaan && !berjalan && (
        <HasilAnalisis
          pekerjaan={pekerjaan}
          onTutup={() => onBukaPekerjaan(null)}
          onBukaGagal={() => onBukaUlasanGagal(pekerjaan.id)}
        />
      )}
      {pekerjaan && (
        <>
          <div className="flex flex-wrap items-start gap-4">
            <TabelBatch batch={batch} />
            <DistribusiRun
              distribusi={a?.distribusi ?? []}
              reviewSelesai={a?.review_selesai ?? 0}
            />
          </div>
          <div className="flex flex-wrap items-start gap-4">
            <ReviewTerbaru terbaru={terbaru} berjalan={berjalan} />
            <DampakKantor daftar={a?.dampak_kantor ?? []} />
          </div>
        </>
      )}

      {!pekerjaan && (
        <KartuSiapAnalisis
          antrean={antrean}
          lainBerjalan={lainBerjalan}
          bolehJalankan={bolehJalankan}
          onMulai={setDialog}
        />
      )}

      {bolehJalankan && dialog && antrean.data && (
        <DialogJalankanAnalisis
          mode={dialog}
          antrean={antrean.data}
          onTutup={() => setDialog(null)}
          onBerhasil={(job) => {
            setDialog(null);
            onBukaPekerjaan(job.id);
          }}
        />
      )}
    </div>
  );
};

export default TabUpdateAnalisis;

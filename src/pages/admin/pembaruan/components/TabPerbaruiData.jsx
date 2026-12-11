import { useEffect, useState } from 'react';
import KeadaanMuat from '@components/KeadaanMuat';
import { ringkasPerubahan, sudahBerakhir } from '@helpers/pekerjaan';
import {
  useDetailPekerjaan,
  usePersiapanPerbarui,
  useTempatLangsung,
} from '@hooks/data/admin/pekerjaan';
import { useJudulPekerjaan } from '@hooks/useJudulPekerjaan';
import { usePekerjaanAktif } from '@hooks/usePekerjaanAktif';
import { useSesiAdminStore } from '@stores/sesiAdmin';
import BannerKunci from './BannerKunci';
import DialogPerbaruiData from './DialogPerbaruiData';
import HasilPerbarui from './HasilPerbarui';
import KartuSiapPerbarui from './KartuSiapPerbarui';
import KemajuanPerbarui from './KemajuanPerbarui';
import TabelTempatLangsung from './TabelTempatLangsung';

// Tab Perbarui Data. Keadaan dibaca dari server, bukan dari state React:
// - ada pekerjaan perbarui_data berjalan (A-75) → id-nya ditaruh di URL, layar kemajuan;
// - ?pekerjaan=<id> perbarui_data yang sudah berakhir → layar hasil;
// - selain itu → kartu "Sebelum mulai" + tombol (nonaktif bila pekerjaan lain berjalan).
const TabPerbaruiData = ({ idPekerjaan, onBukaPekerjaan, onKeAnalisis }) => {
  const peran = useSesiAdminStore((s) => s.admin?.peran);
  const bolehJalankan = peran === 'admin' || peran === 'superuser';
  const [dialog, setDialog] = useState(false);
  const aktif = usePekerjaanAktif({ cepat: true });
  const pekerjaanAktif = aktif.data ?? null;
  const aktifPerbarui = pekerjaanAktif?.jenis === 'perbarui_data' ? pekerjaanAktif : null;
  const idTampil = aktifPerbarui?.id ?? idPekerjaan;
  const detail = useDetailPekerjaan(idTampil);
  const persiapan = usePersiapanPerbarui();

  const pekerjaan = detail.data?.jenis === 'perbarui_data' ? detail.data : null;
  const berjalan = Boolean(pekerjaan) && !sudahBerakhir(pekerjaan);
  const tempat = useTempatLangsung(pekerjaan?.id ?? null, { berjalan });
  const barisTempat = tempat.data?.baris ?? [];
  useJudulPekerjaan(pekerjaan, 'Perbarui Data');

  // Pekerjaan yang sedang berjalan selalu tercatat di URL, agar hasil tetap tampil setelah selesai
  useEffect(() => {
    if (aktifPerbarui && aktifPerbarui.id !== idPekerjaan) onBukaPekerjaan(aktifPerbarui.id);
  }, [aktifPerbarui, idPekerjaan, onBukaPekerjaan]);

  // ?pekerjaan= yang tidak ada (tautan lama, data contoh MSW yang kembali awal) → kartu sebelum mulai
  const tidakAda = !aktifPerbarui && detail.error?.kode === 'TIDAK_DITEMUKAN';
  useEffect(() => {
    if (tidakAda) onBukaPekerjaan(null);
  }, [tidakAda, onBukaPekerjaan]);

  if (aktif.isError) return <KeadaanMuat jenis="galat" onCobaLagi={() => aktif.refetch()} />;
  if (aktif.isPending || (idTampil && detail.isPending && !tidakAda)) {
    return <KeadaanMuat jenis="memuat" />;
  }

  const lainBerjalan = pekerjaanAktif && !aktifPerbarui ? pekerjaanAktif : null;

  return (
    <div className="flex flex-col gap-5">
      {pekerjaanAktif && <BannerKunci pekerjaan={pekerjaanAktif} />}

      {berjalan && (
        <KemajuanPerbarui
          pekerjaan={pekerjaan}
          pratinjau={ringkasPerubahan(barisTempat)}
          diperbaruiPada={detail.dataUpdatedAt}
          bolehJalankan={bolehJalankan}
        />
      )}
      {pekerjaan && !berjalan && (
        <HasilPerbarui
          pekerjaan={pekerjaan}
          ditahan={barisTempat.filter((b) => b.status === 'ditahan')}
          bolehJalankan={bolehJalankan}
          kunciBerjalan={Boolean(pekerjaanAktif)}
          onTutup={() => onBukaPekerjaan(null)}
          onKeAnalisis={onKeAnalisis}
        />
      )}
      {pekerjaan && (
        <TabelTempatLangsung tempat={tempat} tahap={pekerjaan.tahap} berjalan={berjalan} />
      )}

      {!pekerjaan && (
        <KartuSiapPerbarui
          persiapan={persiapan}
          lainBerjalan={lainBerjalan}
          bolehJalankan={bolehJalankan}
          onMulai={() => setDialog(true)}
        />
      )}

      {bolehJalankan && dialog && persiapan.data && (
        <DialogPerbaruiData
          persiapan={persiapan.data}
          onTutup={() => setDialog(false)}
          onBerhasil={(job) => {
            setDialog(false);
            onBukaPekerjaan(job.id);
          }}
        />
      )}
    </div>
  );
};

export default TabPerbaruiData;

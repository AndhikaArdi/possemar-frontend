import {
  useDaftarNotifikasi,
  useJumlahBelumDibaca,
  useTandaiNotifikasiDibaca,
  useTandaiSemuaNotifikasiDibaca,
} from '@hooks/data/notifikasi';

export const BATAS_PANEL = 5;

export const useNotifikasiTerbaru = (aktif) => {
  const daftar = useDaftarNotifikasi({ batas: BATAS_PANEL }, { enabled: aktif });
  const jumlah = useJumlahBelumDibaca({ enabled: aktif });
  const { mutate: tandai } = useTandaiNotifikasiDibaca();
  const { mutate: tandaiSemua } = useTandaiSemuaNotifikasiDibaca();

  // Keadaan daftar di panel lonceng: belum ada data → memuat atau galat
  let keadaan = 'siap';
  if (aktif && daftar.data === undefined) keadaan = daftar.isError ? 'galat' : 'memuat';

  return {
    keadaan,
    muatUlang: () => daftar.refetch(),
    notifikasi: aktif ? (daftar.data?.daftar.slice(0, BATAS_PANEL) ?? []) : [],
    jumlahBelumDibaca: aktif ? (jumlah.data?.jumlah ?? 0) : 0,
    tandaiDibaca: (id) => tandai(id),
    tandaiSemuaDibaca: () => tandaiSemua(),
  };
};

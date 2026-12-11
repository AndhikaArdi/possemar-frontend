import { useRef } from 'react';
import { namaBerkasEkspor, simpanBerkas } from '@helpers/ekspor';
import { useUnduhExcel } from './data/admin/analitik';

// Unduh Excel A-29 lalu simpan ke perangkat. Nama dari Content-Disposition; bila tidak terbaca,
// nama cadangan menurut aturan nama berkas (fitur_admin_ekspor.md 5). Klik ganda tidak mengirim
// dua kali. unduh(params, {namaKantor?}) → nama berkas; galat dilempar ke pemanggil.
export const useUnduhEkspor = () => {
  const mutasi = useUnduhExcel({ meta: { galatDiTempat: true } });
  const sedang = useRef(false);
  const unduh = async (params, opsi = {}) => {
    if (sedang.current) return null;
    sedang.current = true;
    try {
      const { berkas, nama } = await mutasi.mutateAsync(params);
      const akhir = nama ?? `${namaBerkasEkspor(params, opsi)}.xlsx`;
      simpanBerkas(berkas, akhir);
      return akhir;
    } finally {
      sedang.current = false;
    }
  };
  return { unduh, memproses: mutasi.isPending };
};

import { useRef, useState } from 'react';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import { useMunculkanUlasan, useSembunyikanUlasan } from '@hooks/data/admin/moderasi';

// Aksi sembunyikan/munculkan satu ulasan (Jelajah Ulasan, Moderasi). Sembunyikan lewat
// DialogAlasanSembunyikan (kirimSembunyikan untuk onKirim); munculkan dengan konfirmasi.
// Klik ganda "Munculkan kembali" tidak mengirim dua kali: penjaga aktif sejak klik pertama,
// sebelum tombol nonaktif. Daftar dan antrean disegarkan oleh hook mutasi (Fase 4).
export const useAksiTampilUlasan = (id) => {
  const sembunyikan = useSembunyikanUlasan();
  const munculkan = useMunculkanUlasan();
  const [dialog, setDialog] = useState(false);
  const sedangMunculkan = useRef(false);

  const kirimSembunyikan = async (badan) => {
    await sembunyikan.mutateAsync({ id, ...badan });
    setDialog(false);
    beritahu.berhasil('Ulasan disembunyikan.');
  };

  const munculkanKembali = async () => {
    if (sedangMunculkan.current) return;
    sedangMunculkan.current = true;
    try {
      const ya = await konfirmasi({
        judul: 'Munculkan kembali ulasan ini?',
        teks: 'Ulasan tampil lagi di sisi user dan dihitung kembali di statistik.',
        ya: 'Munculkan',
      });
      if (!ya) return;
      await munculkan.mutateAsync(id);
      beritahu.berhasil('Ulasan dimunculkan kembali.');
    } catch (g) {
      beritahu.galat(g);
    } finally {
      sedangMunculkan.current = false;
    }
  };

  return {
    dialog,
    bukaDialog: () => setDialog(true),
    tutupDialog: () => setDialog(false),
    kirimSembunyikan,
    munculkanKembali,
    memprosesMunculkan: munculkan.isPending,
  };
};

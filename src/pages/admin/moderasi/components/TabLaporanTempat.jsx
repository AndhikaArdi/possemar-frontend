import { useRef } from 'react';
import FilterLipat from '@admin/components/FilterLipat';
import TabelData from '@admin/components/TabelData';
import KeadaanMuat from '@components/KeadaanMuat';
import Lencana from '@components/Lencana';
import MuatLagi from '@components/MuatLagi';
import Tombol from '@components/Tombol';
import { labelJenisLaporanTempat } from '@data/laporan';
import { tanggalPendek } from '@helpers/format';
import { BAWAAN_MODERASI } from '@helpers/moderasi';
import { beritahu } from '@helpers/notifikasi';
import { useLaporanTempat, useTinjauLaporanTempat } from '@hooks/data/admin/laporan';
import SaringTinjauan from './SaringTinjauan';

// Tab Laporan Data Tempat (2.2; A-49): kantor pos, jenis, isi, pelapor · waktu, status, tindakan
// "Ubah data kantor pos" (onUbahData, Kantor Pos & Target 6.14) dan "Tandai sudah ditinjau"
// (A-50; klik ganda tidak mengirim dua kali). Nama kantor pos membuka detailnya (onBukaKantor).
const TabLaporanTempat = ({ p, jumlahBelum, onUbah, onUbahData, onBukaKantor }) => {
  const laporan = useLaporanTempat({ ditinjau: p.ditinjau });
  const tinjau = useTinjauLaporanTempat();
  const sedang = useRef(false);
  const daftar = laporan.data?.daftar ?? [];

  const tandai = async (id) => {
    if (sedang.current) return;
    sedang.current = true;
    try {
      await tinjau.mutateAsync(id);
      beritahu.berhasil('Laporan ditandai sudah ditinjau.');
    } catch (g) {
      beritahu.galat(g);
    } finally {
      sedang.current = false;
    }
  };

  const kolom = [
    {
      kunci: 'kantor',
      judul: 'Kantor pos',
      utama: true,
      isi: (l) => l.kantor.nama,
    },
    {
      kunci: 'jenis',
      judul: 'Jenis',
      isi: (l) => labelJenisLaporanTempat(l.jenis) ?? l.jenis,
    },
    {
      kunci: 'isi',
      judul: 'Isi laporan',
      kelas: 'max-w-[280px] whitespace-pre-line',
      isi: (l) => l.isi ?? <span className="text-teks-2">(tanpa keterangan)</span>,
    },
    {
      kunci: 'pelapor',
      judul: 'Pelapor · waktu',
      kelas: 'text-13 text-teks-2',
      isi: (l) => `${l.pelapor?.nama_tampilan ?? 'User'} · ${tanggalPendek(l.dibuat_pada)}`,
    },
    {
      kunci: 'status',
      judul: 'Status',
      isi: (l) =>
        l.ditinjau_pada ? (
          <span className="flex flex-col items-start gap-0.5">
            <Lencana warna="biru">Sudah ditinjau</Lencana>
            <span className="text-12 text-teks-2">
              {l.ditinjau_oleh?.nama ?? 'Admin'}, {tanggalPendek(l.ditinjau_pada)}
            </span>
          </span>
        ) : (
          <Lencana warna="kuning">Belum ditinjau</Lencana>
        ),
    },
    {
      kunci: 'tindakan',
      judul: 'Tindakan',
      isi: (l) => (
        <span className="flex flex-col items-start gap-1.5">
          <Tombol varian="sekunder" ukuran="kecil" onClick={() => onUbahData(l)}>
            Ubah data kantor pos
          </Tombol>
          {!l.ditinjau_pada && (
            <Tombol
              varian="sekunder"
              ukuran="kecil"
              onClick={() => tandai(l.id)}
              disabled={tinjau.isPending}
            >
              Tandai sudah ditinjau
            </Tombol>
          )}
        </span>
      ),
    },
  ];

  return (
    <section
      aria-label="Laporan data tempat"
      className="overflow-hidden rounded-kotak border border-garis bg-putih"
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-garis px-4 py-3">
        <FilterLipat
          jumlahAktif={Number(p.ditinjau !== BAWAAN_MODERASI.ditinjau)}
          onHapusSemua={() => onUbah({ ditinjau: null })}
        >
          <SaringTinjauan
            nilai={p.ditinjau}
            jumlahBelum={jumlahBelum}
            onGanti={(ditinjau) => onUbah({ ditinjau })}
          />
        </FilterLipat>
        <span className="text-13 text-teks-2">
          Menyimpan perubahan data dari laporan ini otomatis menandainya sudah ditinjau.
        </span>
      </div>
      {laporan.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => laporan.refetch()} />}
      {laporan.isPending && <KeadaanMuat jenis="memuat" />}
      {laporan.data && (
        <TabelData
          judul="Laporan data tempat"
          kolom={kolom}
          baris={daftar}
          onPilihBaris={(l) => onBukaKantor(l.kantor.id)}
          kosong="Tidak ada laporan data tempat di saringan ini."
        />
      )}
      {laporan.hasNextPage && (
        <div className="p-3.5">
          <MuatLagi
            adaLagi
            memuat={laporan.isFetchingNextPage}
            onMuat={() => laporan.fetchNextPage()}
            label="Muat laporan berikutnya"
          />
        </div>
      )}
    </section>
  );
};

export default TabLaporanTempat;

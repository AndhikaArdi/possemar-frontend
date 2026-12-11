import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import IkonAdmin from '@admin/components/IkonAdmin';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { angka } from '@helpers/format';
import { bacaParamJelajah, paramApiJelajah, tulisParamJelajah } from '@helpers/jelajahUlasan';
import { beritahu } from '@helpers/notifikasi';
import { useKantorAdmin } from '@hooks/data/admin/analitik';
import { useUlasanAdmin } from '@hooks/data/admin/moderasi';
import { useFilterUrl } from '@hooks/useFilterUrl';
import { useUnduhEkspor } from '@hooks/useUnduhEkspor';
import { useSesiAdminStore } from '@stores/sesiAdmin';
import DaftarUlasanJelajah from './components/DaftarUlasanJelajah';
import FilterJelajah from './components/FilterJelajah';
import PanelUlasan from './components/PanelUlasan';

// Jelajah Ulasan (A6; fitur_admin_jelajah_ulasan.md): semua filter di URL (bacaParamJelajah),
// Periode/Sumber dari filter global. Daftar A-40 (50 per muat), panel detail A-41 untuk ulasan
// `?buka=<id>`. Sembunyikan/Munculkan hanya Admin/Superuser; Pemantau hanya membaca.
const JelajahUlasan = () => {
  const [cari, setCari] = useSearchParams();
  const { periode, sumber } = useFilterUrl();
  const peran = useSesiAdminStore((s) => s.admin?.peran);
  const excel = useUnduhEkspor();
  const p = bacaParamJelajah(cari);
  const ulasan = useUlasanAdmin(paramApiJelajah(p, { periode, sumber }));
  // Nama kantor pos untuk pilihan dan chip filter (A-25, kantor pos yang tampil)
  const kantor = useKantorAdmin({ urut: 'nama' });

  const ubah = useCallback(
    (perubahan) => setCari((lama) => tulisParamJelajah(lama, perubahan), { replace: true }),
    [setCari],
  );

  // Ekspor hasil filter (4): A-29 cakupan=ulasan + filter A-40 yang sama dengan daftar (Q3)
  const unduhExcel = async () => {
    try {
      const nama = await excel.unduh({
        cakupan: 'ulasan',
        ...paramApiJelajah(p, { periode, sumber }),
      });
      if (nama) beritahu.berhasil(`Excel diunduh: ${nama}`);
    } catch (g) {
      beritahu.galat(g);
    }
  };

  const daftar = ulasan.data?.daftar ?? [];
  const total = ulasan.data?.meta?.jumlah_total ?? null;
  const pilihanKantor = (kantor.data?.daftar ?? []).map((k) => ({ id: k.id, nama: k.nama }));

  return (
    <HalamanAdmin
      eyebrow="Analisis"
      judul="Jelajah Ulasan"
      filter
      aksi={
        <>
          {total !== null && (
            <span role="status" className="text-13 text-teks-2">
              {angka(total)} ulasan cocok
            </span>
          )}
          <Tombol onClick={unduhExcel} memproses={excel.memproses}>
            <IkonAdmin nama="unduh" ukuran={16} tebal={2} />
            Ekspor hasil filter (Excel)
          </Tombol>
        </>
      }
    >
      <div className="flex w-full max-w-[1240px] flex-col gap-4">
        <FilterJelajah p={p} kantor={pilihanKantor} onUbah={ubah} />
        <p
          role="note"
          className="flex gap-2.5 rounded-isian border border-kuning-garis bg-kuning px-3.5 py-3 text-13 leading-normal text-kuning-teks"
        >
          <span aria-hidden="true">ⓘ</span>
          Label aspek dan sentimen dibuat otomatis oleh model dan bisa keliru; label tidak bisa
          diubah dari dashboard. Model dilatih dari ulasan Google, jadi hasil pada ulasan web belum
          divalidasi.
        </p>
        <div className="flex flex-wrap items-start gap-4">
          {ulasan.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => ulasan.refetch()} />}
          {ulasan.isPending && <KeadaanMuat jenis="memuat" />}
          {ulasan.data && (
            <DaftarUlasanJelajah
              daftar={daftar}
              terbuka={p.buka}
              onBuka={(id) => ubah({ buka: id })}
              adaLagi={ulasan.hasNextPage}
              memuat={ulasan.isFetchingNextPage}
              onMuat={() => ulasan.fetchNextPage()}
            />
          )}
          {p.buka !== null && (
            <PanelUlasan
              key={p.buka}
              id={p.buka}
              bolehKelola={peran === 'admin' || peran === 'superuser'}
              onTutup={() => ubah({ buka: null })}
            />
          )}
        </div>
      </div>
    </HalamanAdmin>
  );
};

export default JelajahUlasan;

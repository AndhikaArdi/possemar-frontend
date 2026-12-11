import { useRef } from 'react';
import KotakKemajuan from '@admin/pembaruan/components/KotakKemajuan';
import Tombol from '@components/Tombol';
import { angka, usd, waktuRelatif } from '@helpers/format';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import { jamWib, teksDurasi } from '@helpers/pekerjaan';
import { useBatalkanPekerjaan } from '@hooks/data/admin/pekerjaan';
import { useSekarang } from '@hooks/useSekarang';

// Langkah 2 Tambah kantor pos: kemajuan ringkas run Apify (fitur_admin_kantor_pos.md 4 no. 4;
// data A-77 dipoll useDetailPekerjaan). Lama berjalan dihitung di browser. Batalkan run = A-78.
const KemajuanTambah = ({ pekerjaan, diperbaruiPada, onTutup }) => {
  const sekarang = useSekarang(1000);
  const batal = useBatalkanPekerjaan();
  const sedang = useRef(false);
  const s = pekerjaan.scraping;
  const apify = s?.apify;
  const biaya = pekerjaan.biaya_usd ?? 0;
  const batasBiaya = pekerjaan.batas_biaya_usd;
  const lama = (sekarang - Date.parse(apify?.mulai ?? pekerjaan.mulai)) / 1000;
  const adaUlasan = (s?.tempat_selesai ?? 0) > 0;

  const batalkan = async () => {
    if (sedang.current) return;
    sedang.current = true;
    try {
      const ya = await konfirmasi({
        judul: 'Batalkan run Tambah kantor pos?',
        teks: 'Run Apify dihentikan. Biaya yang sudah terpakai tetap dihitung; kantor pos tidak disimpan.',
        ya: 'Batalkan run',
        batal: 'Kembali',
        bahaya: true,
      });
      if (!ya) return;
      await batal.mutateAsync({ id: pekerjaan.id });
      beritahu.info('Run Tambah kantor pos dibatalkan.');
    } catch (g) {
      beritahu.galat(g);
    } finally {
      sedang.current = false;
    }
  };

  return (
    <>
      <div className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-kuning px-2.5 py-1 text-13 font-extrabold text-kuning-teks">
            <span aria-hidden="true" className="size-2 rounded-full bg-oker" />
            {apify?.status ?? 'RUNNING'}
          </span>
          <span className="text-13 text-teks-2">
            Dimulai {jamWib(pekerjaan.mulai)} · diperbarui{' '}
            {waktuRelatif(new Date(diperbaruiPada).toISOString(), new Date(sekarang))}
          </span>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-2.5">
          <KotakKemajuan label="Lama berjalan" nilai={teksDurasi(lama)} />
          <KotakKemajuan
            label="Ulasan terambil"
            nilai={adaUlasan ? angka(s.ulasan_terambil) : 'belum ada'}
            keterangan={adaUlasan ? null : 'angka muncul saat tempat selesai'}
          />
          <KotakKemajuan
            label="Biaya berjalan"
            nilai={usd(biaya)}
            persen={batasBiaya ? (biaya / batasBiaya) * 100 : 0}
            warnaBatang="bg-oker"
            keterangan={`dari batas ${usd(batasBiaya)}`}
          />
        </div>
        <div className="flex flex-wrap gap-2.5 rounded-isian border border-pengganti bg-krem px-3 py-2.5">
          <span className="text-12 font-bold text-teks-2">Pesan actor</span>
          <span className="font-mono text-13">{apify?.pesan ?? '–'}</span>
        </div>
        <p className="text-13 text-teks-2">
          Dialog ini boleh ditutup; kemajuan juga terlihat di Pembaruan Data.
        </p>
      </div>
      <div className="-mx-[22px] flex flex-wrap justify-between gap-2.5 border-t border-garis px-[22px] pt-3.5">
        <Tombol varian="garisBahaya" onClick={batalkan} memproses={batal.isPending}>
          Batalkan run
        </Tombol>
        <Tombol varian="sekunder" onClick={onTutup}>
          Tutup
        </Tombol>
      </div>
    </>
  );
};

export default KemajuanTambah;

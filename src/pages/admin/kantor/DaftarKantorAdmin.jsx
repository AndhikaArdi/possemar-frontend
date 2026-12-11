import { keepPreviousData } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import KeadaanMuat from '@components/KeadaanMuat';
import {
  BAWAAN_KANTOR,
  SARING_KANTOR,
  adaJumlahLaporan,
  bacaParamKantor,
} from '@helpers/kantorAdmin';
import { beritahu } from '@helpers/notifikasi';
import { cariDenganFilter } from '@helpers/tautanAdmin';
import { useKantorAdmin, useStatusRingkasan } from '@hooks/data/admin/analitik';
import { useFilterUrl } from '@hooks/useFilterUrl';
import { useUnduhEkspor } from '@hooks/useUnduhEkspor';
import SaringKantor from './components/SaringKantor';
import TabelKantor from './components/TabelKantor';

// Per Kantor Pos · daftar (A5; fitur_admin_analisis_kantor.md 1). Semua baris dari satu request
// A-25 (cari, kecamatan, kolom aspek, urut di backend); saringan cepat disaring di sini. Semua
// pilihan di URL; nilai bawaan tidak ditulis. "Ada laporan" tidak dirender bila backend tidak
// mengirim jumlah laporan (Pemantau). Ekspor Excel langsung diunduh (A-29).
const DaftarKantorAdmin = () => {
  const [cari, setCari] = useSearchParams();
  const navigate = useNavigate();
  const { periode, sumber } = useFilterUrl();
  const filter = { periode, sumber };
  const excel = useUnduhEkspor();
  const p = bacaParamKantor(cari);
  const kantor = useKantorAdmin(
    {
      ...filter,
      aspek: p.aspek,
      urut: p.urut,
      kecamatan: p.kecamatan ?? undefined,
      q: p.q || undefined,
    },
    { placeholderData: keepPreviousData },
  );
  const status = useStatusRingkasan();

  // "Ekspor Excel" (fitur_admin_analisis_kantor.md 1): A-29 dengan periode/sumber halaman;
  // saringan kecamatan → cakupan kecamatan, selain itu kota (Q2)
  const unduhExcel = async () => {
    try {
      const nama = await excel.unduh({
        cakupan: p.kecamatan ? 'kecamatan' : 'kota',
        ...(p.kecamatan ? { id: String(p.kecamatan) } : {}),
        ...filter,
      });
      if (nama) beritahu.berhasil(`Excel diunduh: ${nama}`);
    } catch (g) {
      beritahu.galat(g);
    }
  };

  const ubah = useCallback(
    (perubahan) =>
      setCari(
        (lama) => {
          const baru = new URLSearchParams(lama);
          Object.entries(perubahan).forEach(([kunci, nilai]) => {
            if (nilai === null || nilai === '' || nilai === BAWAAN_KANTOR[kunci])
              baru.delete(kunci);
            else baru.set(kunci, String(nilai));
          });
          return baru;
        },
        { replace: true },
      ),
    [setCari],
  );

  const daftar = kantor.data?.daftar ?? [];
  const adaLaporan = adaJumlahLaporan(daftar);
  const saring = p.saring === 'laporan' && !adaLaporan ? 'semua' : p.saring;
  const jumlah = Object.fromEntries(
    SARING_KANTOR.map((s) => [s.nilai, daftar.filter(s.cocok).length]),
  );
  const tampil = daftar.filter(SARING_KANTOR.find((s) => s.nilai === saring).cocok);
  // Detail membawa alamat daftar ini agar "← Semua kantor pos" kembali ke pilihan yang sama
  const buka = (id) =>
    navigate(`/dashboard-admin/kantor-pos/${id}${cariDenganFilter(filter)}`, {
      state: { kembali: `/dashboard-admin/kantor-pos?${cari.toString()}` },
    });

  return (
    <HalamanAdmin
      eyebrow="Analisis"
      judul="Per Kantor Pos"
      filter
      diperbaruiPada={status.data?.data_diperbarui_pada ?? null}
    >
      <div className="flex w-full max-w-[1240px] flex-col gap-4">
        <SaringKantor
          p={{ ...p, saring }}
          jumlah={jumlah}
          adaLaporan={adaLaporan}
          onUbah={ubah}
          onEkspor={unduhExcel}
          memprosesEkspor={excel.memproses}
        />
        {kantor.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => kantor.refetch()} />}
        {kantor.isPending && <KeadaanMuat jenis="memuat" />}
        {kantor.data && (
          <div
            aria-busy={kantor.isPlaceholderData}
            className={`transition-opacity ${kantor.isPlaceholderData ? 'opacity-60' : ''}`}
          >
            <TabelKantor
              baris={tampil.filter((b) => b.data_cukup)}
              barisKurang={tampil.filter((b) => !b.data_cukup)}
              aspek={p.aspek}
              urut={p.urut}
              total={daftar.length}
              onUrut={(urut) => ubah({ urut })}
              onBuka={buka}
            />
          </div>
        )}
      </div>
    </HalamanAdmin>
  );
};

export default DaftarKantorAdmin;

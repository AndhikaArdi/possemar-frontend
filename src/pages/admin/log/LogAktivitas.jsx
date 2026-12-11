import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { angka } from '@helpers/format';
import { bacaParamLog, paramApiLog } from '@helpers/logAdmin';
import { useDaftarAkunAdmin, useLogAdmin } from '@hooks/data/admin/akun';
import DaftarLog from './components/DaftarLog';
import FilterLog from './components/FilterLog';

// Log Aktivitas (A12; fitur_admin_akun.md 6.3), hanya Superuser. A-11 berkursor, urut terbaru;
// filter di URL (admin, aksi = kelompok, dari, sampai). "Muat yang lebih lama" memakai
// `meta.berikutnya` sebagai `sebelum`. Log tidak bisa diubah atau dihapus dari web.
const LogAktivitas = () => {
  const [cari, setCari] = useSearchParams();
  const p = bacaParamLog(cari);
  const params = paramApiLog(p);
  const log = useLogAdmin(params ?? {}, { enabled: params !== null });
  const akun = useDaftarAkunAdmin({});
  const [terbuka, setTerbuka] = useState(null);

  const ubah = useCallback(
    (perubahan) =>
      setCari(
        (lama) => {
          const baru = new URLSearchParams(lama);
          Object.entries(perubahan).forEach(([k, v]) =>
            v === null || v === '' ? baru.delete(k) : baru.set(k, String(v)),
          );
          return baru;
        },
        { replace: true },
      ),
    [setCari],
  );

  const daftar = log.data?.daftar ?? [];

  return (
    <HalamanAdmin eyebrow="Pengaturan · hanya Superuser" judul="Log Aktivitas">
      <div className="flex w-full max-w-[1240px] flex-col gap-4">
        <FilterLog
          p={p}
          admin={akun.data?.daftar ?? []}
          galatTanggal={
            params === null ? 'Tanggal Sampai harus sama dengan atau setelah Dari.' : null
          }
          onUbah={ubah}
        />
        {log.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => log.refetch()} />}
        {params !== null && log.isPending && <KeadaanMuat jenis="memuat" />}
        {log.data && (
          <section className="overflow-hidden rounded-kotak border border-garis bg-putih">
            <DaftarLog daftar={daftar} terbuka={terbuka} onBuka={setTerbuka} />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-garis-pemisah px-5 py-3">
              <span className="text-13 text-teks-2">
                {angka(daftar.length)} baris dimuat · Log tidak pernah memuat kata sandi, token,
                atau header Authorization.
              </span>
              {log.hasNextPage && (
                <Tombol
                  varian="sekunder"
                  onClick={() => log.fetchNextPage()}
                  memproses={log.isFetchingNextPage}
                >
                  Muat yang lebih lama
                </Tombol>
              )}
            </div>
          </section>
        )}
      </div>
    </HalamanAdmin>
  );
};

export default LogAktivitas;

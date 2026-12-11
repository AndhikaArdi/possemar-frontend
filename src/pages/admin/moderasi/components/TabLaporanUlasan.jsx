import FilterLipat from '@admin/components/FilterLipat';
import Lencana from '@components/Lencana';
import KeadaanMuat from '@components/KeadaanMuat';
import KolomPilihan from '@components/KolomPilihan';
import MuatLagi from '@components/MuatLagi';
import { labelAlasanLaporan } from '@data/laporan';
import { angka, waktuRelatif } from '@helpers/format';
import { LABEL_SUMBER_ULASAN } from '@helpers/jelajahUlasan';
import { BAWAAN_MODERASI, statusLaporanUlasan, URUT_LAPORAN_ULASAN } from '@helpers/moderasi';
import { useLaporanUlasan } from '@hooks/data/admin/laporan';
import PanelLaporanUlasan from './PanelLaporanUlasan';
import SaringTinjauan from './SaringTinjauan';

// Tab Laporan Ulasan (2.1; A-46): dikelompokkan per ulasan, saringan tinjauan, urutan; klik baris
// membuka panel (A-47). Ulasan yang sudah disembunyikan tetap muncul dengan statusnya.
// p = bacaParamModerasi; onUbah menulis URL.
const TabLaporanUlasan = ({ p, jumlahBelum, onUbah }) => {
  const laporan = useLaporanUlasan({ ditinjau: p.ditinjau, urut: p.urut });
  const daftar = laporan.data?.daftar ?? [];
  const jumlah7Hari = laporan.data?.meta?.jumlah_7_hari;

  return (
    <div className="flex flex-wrap items-start gap-4">
      <section
        aria-label="Ulasan yang dilaporkan"
        className="min-w-0 flex-[1_1_520px] overflow-hidden rounded-kotak border border-garis bg-putih"
      >
        <div className="flex flex-wrap items-center gap-3 border-b border-garis px-4 py-3">
          <FilterLipat
            jumlahAktif={Number(p.ditinjau !== BAWAAN_MODERASI.ditinjau)}
            onHapusSemua={() => onUbah({ ditinjau: null, buka: null })}
          >
            <SaringTinjauan
              nilai={p.ditinjau}
              jumlahBelum={jumlahBelum}
              onGanti={(ditinjau) => onUbah({ ditinjau, buka: null })}
            />
            <KolomPilihan
              label="Urutkan"
              gayaLabel="samping"
              pilihan={URUT_LAPORAN_ULASAN}
              value={p.urut}
              onChange={(e) => onUbah({ urut: e.target.value })}
              className="md:order-2"
            />
          </FilterLipat>
          <span className="flex-1 text-13 text-teks-2 md:order-1">
            Dikelompokkan per ulasan
            {jumlah7Hari !== undefined && ` · 7 hari terakhir: ${angka(jumlah7Hari)} laporan`}
          </span>
        </div>
        {laporan.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => laporan.refetch()} />}
        {laporan.isPending && <KeadaanMuat jenis="memuat" />}
        {laporan.data && daftar.length === 0 && (
          <p className="px-4 py-8 text-center text-14 text-teks-2">
            Tidak ada laporan ulasan di saringan ini.
          </p>
        )}
        <ul>
          {daftar.map((r) => {
            const status = statusLaporanUlasan(r);
            const aktif = r.ulasan.id === p.buka;
            return (
              <li key={r.ulasan.id}>
                <button
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => onUbah({ buka: r.ulasan.id })}
                  className={`grid w-full grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-x-3 gap-y-1.5 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] border-b border-garis-pemisah px-4 py-3.5 text-left ${aktif ? 'bg-terpilih' : 'hover:bg-gading'}`}
                >
                  <span className="flex flex-col items-center rounded-isian bg-peringatan px-1 py-1.5 text-peringatan-teks-2">
                    <strong className="text-[18px] leading-none">{angka(r.jumlah_laporan)}</strong>
                    <span className="text-11">laporan</span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-13 text-teks-2">
                      <strong className="text-teks">{r.ulasan.kantor.nama}</strong> ·{' '}
                      {LABEL_SUMBER_ULASAN[r.ulasan.sumber] ?? r.ulasan.sumber} · terakhir{' '}
                      {waktuRelatif(r.laporan_terakhir_pada)}
                    </span>
                    <span className="line-clamp-2 text-14">
                      {r.ulasan.cuplikan ?? (
                        <em className="text-teks-2">(hanya bintang, tanpa teks)</em>
                      )}
                    </span>
                    <span className="text-12 text-teks-2">
                      Alasan terbanyak:{' '}
                      {labelAlasanLaporan(r.alasan_terbanyak) ?? r.alasan_terbanyak}
                    </span>
                  </span>
                  <span className="col-start-2 sm:col-start-auto">
                    <Lencana warna={status.warna}>{status.label}</Lencana>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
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
      {p.buka !== null && (
        <PanelLaporanUlasan key={p.buka} id={p.buka} onTutup={() => onUbah({ buka: null })} />
      )}
    </div>
  );
};

export default TabLaporanUlasan;

import FilterLipat from '@admin/components/FilterLipat';
import ChipPilihan from '@components/ChipPilihan';
import KeadaanMuat from '@components/KeadaanMuat';
import KolomPilihan from '@components/KolomPilihan';
import Lencana from '@components/Lencana';
import MuatLagi from '@components/MuatLagi';
import { labelTopik, TOPIK_LAPORAN_SARAN } from '@data/laporan';
import { angka, tanggalPendek } from '@helpers/format';
import { BAWAAN_MODERASI, SARING_BALAS, statusBalasan } from '@helpers/moderasi';
import { useLaporanSaran } from '@hooks/data/admin/laporan';
import TiketSaran from './TiketSaran';

const PILIHAN_TOPIK = [
  { nilai: '', label: 'Semua topik' },
  ...TOPIK_LAPORAN_SARAN.map((t) => ({ nilai: t.kode, label: t.label })),
];

// "Pesan masuk" Laporan & Saran (2.3a; A-51): saringan Belum/Sudah dibalas/Semua + topik, daftar
// kiri, tiket terbuka di kanan (`buka`). jumlahBelum = A-21 antrean.laporan_saran.
const PesanMasuk = ({ p, jumlahBelum, onUbah }) => {
  const laporan = useLaporanSaran({ dibalas: p.dibalas, topik: p.topik ?? undefined });
  const daftar = laporan.data?.daftar ?? [];

  return (
    <div className="flex flex-wrap items-start gap-4">
      <section
        aria-label="Daftar Laporan & Saran"
        className="min-w-0 flex-[1_1_320px] overflow-hidden rounded-kotak border border-garis bg-putih lg:max-w-[420px]"
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-garis px-4 py-3">
          <FilterLipat
            jumlahAktif={Number(p.dibalas !== BAWAAN_MODERASI.dibalas) + Number(p.topik !== null)}
            onHapusSemua={() => onUbah({ dibalas: null, topik: null, buka: null })}
          >
            <div role="group" aria-label="Saring status balasan" className="flex flex-wrap gap-1.5">
              {SARING_BALAS.map((s) => (
                <ChipPilihan
                  key={s.nilai}
                  terpilih={p.dibalas === s.nilai}
                  onClick={() => onUbah({ dibalas: s.nilai, buka: null })}
                >
                  {s.nilai === 'belum' && jumlahBelum !== null
                    ? `${s.label} · ${angka(jumlahBelum)}`
                    : s.label}
                </ChipPilihan>
              ))}
            </div>
            <KolomPilihan
              label="Topik"
              labelTersembunyi
              pilihan={PILIHAN_TOPIK}
              value={p.topik ?? ''}
              onChange={(e) => onUbah({ topik: e.target.value || null, buka: null })}
            />
          </FilterLipat>
        </div>
        {laporan.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => laporan.refetch()} />}
        {laporan.isPending && <KeadaanMuat jenis="memuat" />}
        {laporan.data && daftar.length === 0 && (
          <p className="px-4 py-8 text-center text-14 text-teks-2">
            Tidak ada pesan di saringan ini.
          </p>
        )}
        <ul>
          {daftar.map((l) => {
            const status = statusBalasan(l.jumlah_balasan);
            const aktif = l.id === p.buka;
            return (
              <li key={l.id}>
                <button
                  type="button"
                  aria-pressed={aktif}
                  onClick={() => onUbah({ buka: l.id })}
                  className={`flex w-full flex-col gap-1 border-b border-garis-pemisah px-4 py-3 text-left ${aktif ? 'bg-terpilih shadow-[inset_3px_0_0_var(--color-sogan)]' : 'hover:bg-gading'}`}
                >
                  <span className="flex flex-wrap items-center gap-2 text-12 text-teks-2">
                    <span className="font-semibold">
                      {l.nomor_tiket} · {labelTopik(l.topik) ?? l.topik}
                    </span>
                    <span>{tanggalPendek(l.dibuat_pada)}</span>
                    <Lencana warna={status.warna}>{status.label}</Lencana>
                  </span>
                  <strong className="text-14">{l.pelapor?.nama_tampilan ?? 'User'}</strong>
                  <span className="line-clamp-2 text-13 text-teks-isi">{l.cuplikan}</span>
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
              label="Muat pesan berikutnya"
            />
          </div>
        )}
      </section>
      {p.buka !== null ? (
        <TiketSaran key={p.buka} id={p.buka} />
      ) : (
        <p className="flex-[2_1_480px] rounded-kotak border border-dashed border-garis-isian bg-putih p-6 text-14 text-teks-2">
          Pilih satu pesan di kiri untuk membaca dan membalasnya.
        </p>
      )}
    </div>
  );
};

export default PesanMasuk;

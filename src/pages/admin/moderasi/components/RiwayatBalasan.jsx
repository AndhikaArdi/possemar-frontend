import { useState } from 'react';
import FilterLipat from '@admin/components/FilterLipat';
import ChipPilihan from '@components/ChipPilihan';
import KeadaanMuat from '@components/KeadaanMuat';
import Lencana from '@components/Lencana';
import MuatLagi from '@components/MuatLagi';
import { labelTopik } from '@data/laporan';
import { angka, desimal, tanggalJam } from '@helpers/format';
import { useBalasanLaporan, useDetailLaporanSaran } from '@hooks/data/admin/laporan';

const KOLOM = 'grid-cols-[8rem_8rem_9rem_10rem_minmax(0,1fr)_7rem_1.5rem]';

const teksJam = (jam) =>
  jam === null ? '–' : jam < 48 ? `${desimal(jam, 1)} jam` : `${desimal(jam / 24, 1)} hari`;

// Isi baris yang dibuka: pesan asal user dan balasan lengkap berdampingan (A-52)
const RincianBaris = ({ baris }) => {
  const detail = useDetailLaporanSaran(baris.laporan.id);
  if (!detail.data) return <KeadaanMuat jenis={detail.isError ? 'galat' : 'memuat'} />;
  const t = detail.data;
  const b = t.balasan.find((x) => x.id === baris.id);
  return (
    <div className="flex flex-wrap gap-4 px-5 pt-1 pb-4">
      <div className="min-w-0 flex-[1_1_300px] rounded-isian border border-garis bg-gading p-3">
        <p className="mb-1 text-12 text-teks-2">
          {t.nomor_tiket} · pesan asal dari {t.pelapor.nama_tampilan} · {tanggalJam(t.dibuat_pada)}
        </p>
        <p className="text-13 leading-relaxed whitespace-pre-line">{t.pesan}</p>
      </div>
      {b && (
        <div className="min-w-0 flex-[1_1_300px] rounded-isian border border-garis p-3">
          <p className="text-13 font-extrabold">{b.judul}</p>
          <p className="mb-1.5 text-12 text-teks-2">
            Dari Tim PosSemar · dikirim oleh <strong className="text-sogan">{b.admin?.nama}</strong>{' '}
            · {tanggalJam(b.dibuat_pada)} ·{' '}
            {b.dibaca_pada ? `Dibaca ${tanggalJam(b.dibaca_pada)}` : 'Belum dibaca'}
          </p>
          <p className="text-13 leading-relaxed whitespace-pre-line">{b.isi}</p>
        </div>
      )}
    </div>
  );
};

// "Riwayat balasan" (2.3b; A-54): ringkasan 4 angka, saringan admin (`admin`), tabel terbaru di
// atas; klik baris membuka pesan asal + balasan lengkap. Pilihan admin diambil dari balasan yang
// sudah dimuat tanpa saringan.
const RiwayatBalasan = ({ p, onUbah }) => {
  const semua = useBalasanLaporan({});
  const tersaring = useBalasanLaporan(
    { admin: p.admin ?? undefined },
    { enabled: p.admin !== null },
  );
  const daftar = (p.admin === null ? semua : tersaring).data?.daftar ?? [];
  const aktif = p.admin === null ? semua : tersaring;
  const r = semua.data?.meta?.ringkasan;
  const [terbuka, setTerbuka] = useState(null);
  const admin = [...new Map((semua.data?.daftar ?? []).map((b) => [b.admin.id, b.admin])).values()];

  return (
    <div className="flex flex-col gap-4">
      {r && (
        <section
          aria-label="Ringkasan balasan"
          className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3"
        >
          {[
            ['Balasan terkirim', angka(r.terkirim_30_hari), '30 hari terakhir'],
            [
              'Pesan sudah dibalas',
              `${angka(r.laporan_dibalas)} dari ${angka(r.laporan_total)}`,
              `${angka(r.laporan_total - r.laporan_dibalas)} belum dibalas`,
            ],
            ['Dibaca user', angka(r.sudah_dibaca), 'balasan, dari notifikasi Pesan diterima'],
            [
              'Rata-rata waktu balas',
              teksJam(r.rata_jam_balasan_pertama),
              'sampai balasan pertama',
            ],
          ].map(([label, nilai, ket]) => (
            <div key={label} className="rounded-kotak border border-garis bg-putih p-4">
              <p className="text-12 font-semibold text-teks-2">{label}</p>
              <p className="text-22 font-extrabold">{nilai}</p>
              <p className="text-12 text-teks-2">{ket}</p>
            </div>
          ))}
        </section>
      )}
      <section
        aria-label="Riwayat balasan"
        className="overflow-hidden rounded-kotak border border-garis bg-putih"
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-garis px-4 py-3">
          <FilterLipat
            jumlahAktif={Number(p.admin !== null)}
            onHapusSemua={() => onUbah({ admin: null })}
          >
            <div role="group" aria-label="Saring admin" className="flex flex-wrap gap-1.5">
              <ChipPilihan terpilih={p.admin === null} onClick={() => onUbah({ admin: null })}>
                Semua admin
              </ChipPilihan>
              {admin.map((a) => (
                <ChipPilihan
                  key={a.id}
                  terpilih={p.admin === a.id}
                  onClick={() => onUbah({ admin: a.id })}
                >
                  {a.nama}
                </ChipPilihan>
              ))}
            </div>
          </FilterLipat>
          <span className="ml-auto text-13 text-teks-2">Terbaru di atas</span>
        </div>
        {aktif.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => aktif.refetch()} />}
        {aktif.isPending && <KeadaanMuat jenis="memuat" />}
        <div className="overflow-x-auto">
          <div className="min-w-[980px]">
            <div
              aria-hidden="true"
              className={`grid ${KOLOM} gap-2.5 bg-gading px-5 py-2.5 text-12 font-bold text-teks-2`}
            >
              <span>Dibalas</span>
              <span>Admin</span>
              <span>Penerima</span>
              <span>Tiket · topik</span>
              <span>Judul · cuplikan</span>
              <span>Dibaca user</span>
              <span />
            </div>
            {aktif.data && daftar.length === 0 && (
              <p className="px-5 py-8 text-center text-14 text-teks-2">Belum ada balasan.</p>
            )}
            <ul>
              {daftar.map((b) => {
                const buka = terbuka === b.id;
                return (
                  <li key={b.id} className="border-b border-garis-pemisah">
                    <button
                      type="button"
                      aria-expanded={buka}
                      onClick={() => setTerbuka(buka ? null : b.id)}
                      className={`grid w-full ${KOLOM} items-center gap-2.5 px-5 py-2.5 text-left text-13 ${buka ? 'bg-terpilih' : 'hover:bg-gading'}`}
                    >
                      <span>{tanggalJam(b.dibuat_pada)}</span>
                      <strong className="text-sogan">{b.admin.nama}</strong>
                      <span>{b.penerima?.nama_tampilan ?? 'User'}</span>
                      <span className="flex flex-col text-teks-isi">
                        <span className="font-semibold">{b.laporan.nomor_tiket}</span>
                        {labelTopik(b.laporan.topik) ?? b.laporan.topik}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <strong className="truncate">{b.judul}</strong>
                        <span className="truncate text-teks-isi">{b.cuplikan}</span>
                      </span>
                      <span>
                        {b.dibaca_pada ? (
                          <Lencana>{tanggalJam(b.dibaca_pada)}</Lencana>
                        ) : (
                          <Lencana warna="kuning">Belum</Lencana>
                        )}
                      </span>
                      <span aria-hidden="true" className="text-teks-2">
                        {buka ? '▾' : '▸'}
                      </span>
                    </button>
                    {buka && <RincianBaris baris={b} />}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        {aktif.hasNextPage && (
          <div className="p-3.5">
            <MuatLagi
              adaLagi
              memuat={aktif.isFetchingNextPage}
              onMuat={() => aktif.fetchNextPage()}
              label="Muat balasan berikutnya"
            />
          </div>
        )}
      </section>
    </div>
  );
};

export default RiwayatBalasan;

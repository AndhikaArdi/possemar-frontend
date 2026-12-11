import { useState } from 'react';
import ChipPilihan from '@components/ChipPilihan';
import KeadaanMuat from '@components/KeadaanMuat';
import KolomPilihan from '@components/KolomPilihan';
import Lencana from '@components/Lencana';
import MuatLagi from '@components/MuatLagi';
import { LABEL_PERUBAHAN } from '@helpers/riwayat';
import { usePerubahanPekerjaan } from '@hooks/data/admin/pekerjaan';

const JENIS = ['baru', 'teks_berubah', 'hilang', 'muncul_lagi'];

// Daftar perubahan review satu run Perbarui Data (A-82) dengan saringan jenis dan kantor pos
// (fitur_admin_pembaruan_data.md 4). `kantor`: [{id, nama}] dari tabel per Place ID run itu.
const PerubahanReview = ({ pekerjaanId, kantor }) => {
  const [jenis, setJenis] = useState(null);
  const [kantorId, setKantorId] = useState('');
  const q = usePerubahanPekerjaan(pekerjaanId, {
    jenis: jenis ?? undefined,
    kantor: kantorId || undefined,
  });

  return (
    <section aria-labelledby="judul-perubahan-review" className="flex min-w-0 flex-col gap-3">
      <h3 id="judul-perubahan-review" className="text-15 font-extrabold">
        Perubahan review
      </h3>
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Saring jenis perubahan" className="flex flex-wrap gap-2">
          <ChipPilihan terpilih={jenis === null} onClick={() => setJenis(null)}>
            Semua
          </ChipPilihan>
          {JENIS.map((j) => (
            <ChipPilihan key={j} terpilih={jenis === j} onClick={() => setJenis(j)}>
              {LABEL_PERUBAHAN[j].label}
            </ChipPilihan>
          ))}
        </div>
        <KolomPilihan
          label="Kantor pos"
          labelTersembunyi
          value={kantorId}
          onChange={(e) => setKantorId(e.target.value)}
          className="min-w-[220px] flex-1"
        >
          <option value="">Semua kantor pos</option>
          {kantor.map((k) => (
            <option key={k.id} value={k.id}>
              {k.nama}
            </option>
          ))}
        </KolomPilihan>
      </div>
      {q.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => q.refetch()} />}
      {q.isPending && <KeadaanMuat jenis="memuat" />}
      {q.data && q.data.daftar.length === 0 && (
        <p className="text-14 text-teks-2">Tidak ada perubahan review untuk saringan ini.</p>
      )}
      {q.data && q.data.daftar.length > 0 && (
        <ul>
          {q.data.daftar.map((p) => {
            const j = LABEL_PERUBAHAN[p.jenis] ?? { label: p.jenis, warna: 'abu' };
            return (
              <li
                key={p.id}
                className="grid grid-cols-[100px_minmax(0,1fr)] items-start gap-2 border-t border-garis-pemisah py-2 text-13"
              >
                <span>
                  <Lencana warna={j.warna}>{j.label}</Lencana>
                </span>
                <span className="min-w-0 truncate">
                  <strong>{p.kantor.nama}</strong> ·{' '}
                  {p.review.cuplikan ?? <em className="text-teks-2">(tanpa teks)</em>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <MuatLagi
        adaLagi={q.hasNextPage}
        memuat={q.isFetchingNextPage}
        onMuat={() => q.fetchNextPage()}
      />
    </section>
  );
};

export default PerubahanReview;

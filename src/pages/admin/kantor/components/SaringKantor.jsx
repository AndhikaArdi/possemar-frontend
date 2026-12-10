import { useEffect, useState } from 'react';
import ChipPilihan from '@components/ChipPilihan';
import IsianTeks from '@components/IsianTeks';
import KolomPilihan from '@components/KolomPilihan';
import Tombol from '@components/Tombol';
import { ASPEK } from '@data/aspek';
import { KECAMATAN } from '@data/kecamatan';
import { SARING_KANTOR, URUT_KANTOR } from '@helpers/kantorAdmin';

const JEDA_CARI_MS = 300;

const PILIHAN_KECAMATAN = [
  { nilai: '', label: `Semua kecamatan (${KECAMATAN.length})` },
  ...KECAMATAN.map((k) => ({ nilai: String(k.id), label: k.nama })),
];
const PILIHAN_ASPEK = ASPEK.map((a) => ({ nilai: a.kode, label: a.labelPendek }));
const PILIHAN_URUT = URUT_KANTOR.map((u) => ({ nilai: u.nilai, label: u.label }));

// Baris kendali di atas tabel (kanvas "Per Kantor Pos"): cari, kecamatan, kolom aspek, urut,
// Ekspor Excel, lalu chip saringan dengan jumlahnya. Ketikan cari dikirim setelah jeda 300 ms
// agar tidak satu request per huruf. p = bacaParamKantor; jumlah = {saring: n}.
const SaringKantor = ({ p, jumlah, adaLaporan, onUbah, onEkspor }) => {
  const [teks, setTeks] = useState(p.q);
  // URL berubah dari luar (Kembali, tautan): isian ikut, kecuali hasil ketikan sendiri
  const [qTadi, setQTadi] = useState(p.q);
  if (p.q !== qTadi) {
    setQTadi(p.q);
    if (p.q !== teks.trim()) setTeks(p.q);
  }

  useEffect(() => {
    if (teks.trim() === p.q) return undefined;
    const t = setTimeout(() => onUbah({ q: teks.trim() }), JEDA_CARI_MS);
    return () => clearTimeout(t);
  }, [teks, p.q, onUbah]);

  return (
    <section
      aria-label="Saring kantor pos"
      className="flex flex-col gap-3 rounded-kotak border border-garis bg-putih p-4"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <IsianTeks
          type="search"
          label="Cari nama kantor pos"
          labelTersembunyi
          placeholder="Cari nama kantor pos"
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          className="flex-[1_1_240px]"
        />
        <KolomPilihan
          label="Kecamatan"
          labelTersembunyi
          pilihan={PILIHAN_KECAMATAN}
          value={p.kecamatan === null ? '' : String(p.kecamatan)}
          onChange={(e) => onUbah({ kecamatan: e.target.value || null })}
        />
        <KolomPilihan
          label="Kolom skor aspek"
          gayaLabel="samping"
          pilihan={PILIHAN_ASPEK}
          value={p.aspek}
          onChange={(e) => onUbah({ aspek: e.target.value })}
        />
        <KolomPilihan
          label="Urutkan"
          gayaLabel="samping"
          pilihan={PILIHAN_URUT}
          value={p.urut}
          onChange={(e) => onUbah({ urut: e.target.value })}
        />
        <Tombol varian="sekunder" onClick={onEkspor}>
          Ekspor Excel
        </Tombol>
      </div>
      <div role="group" aria-label="Saringan cepat" className="flex flex-wrap gap-2">
        {SARING_KANTOR.filter((s) => adaLaporan || !s.butuhLaporan).map((s) => (
          <ChipPilihan
            key={s.nilai}
            terpilih={p.saring === s.nilai}
            onClick={() => onUbah({ saring: s.nilai })}
          >
            {s.label} {jumlah[s.nilai] ?? 0}
          </ChipPilihan>
        ))}
      </div>
    </section>
  );
};

export default SaringKantor;

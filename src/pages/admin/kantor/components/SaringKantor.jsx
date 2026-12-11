import FilterLipat from '@admin/components/FilterLipat';
import ChipPilihan from '@components/ChipPilihan';
import IsianTeks from '@components/IsianTeks';
import KolomPilihan from '@components/KolomPilihan';
import Tombol from '@components/Tombol';
import { ASPEK } from '@data/aspek';
import { KECAMATAN } from '@data/kecamatan';
import { SARING_KANTOR, URUT_KANTOR } from '@helpers/kantorAdmin';
import { useIsianTertunda } from '@hooks/useIsianTertunda';

const PILIHAN_KECAMATAN = [
  { nilai: '', label: `Semua kecamatan (${KECAMATAN.length})` },
  ...KECAMATAN.map((k) => ({ nilai: String(k.id), label: k.nama })),
];
const PILIHAN_ASPEK = ASPEK.map((a) => ({ nilai: a.kode, label: a.labelPendek }));
const PILIHAN_URUT = URUT_KANTOR.map((u) => ({ nilai: u.nilai, label: u.label }));

// Baris kendali di atas tabel (kanvas "Per Kantor Pos"): cari, kecamatan, kolom aspek, urut,
// Ekspor Excel, lalu chip saringan dengan jumlahnya. Ketikan cari dikirim setelah jeda 300 ms
// agar tidak satu request per huruf. p = bacaParamKantor; jumlah = {saring: n}.
// Layar sempit: pilihan dan chip dilipat ke tombol "Filter (n)"; cari dan Ekspor tetap terlihat.
const SaringKantor = ({ p, jumlah, adaLaporan, onUbah, onEkspor, memprosesEkspor = false }) => {
  const [teks, setTeks] = useIsianTertunda(p.q, (q) => onUbah({ q }));
  // Filter = kecamatan + saringan cepat; kolom aspek dan urutan bukan filter
  const jumlahAktif = Number(p.kecamatan !== null) + Number(p.saring !== 'semua');

  return (
    <section
      aria-label="Saring kantor pos"
      className="rounded-kotak border border-garis bg-putih p-4"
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
        <FilterLipat
          jumlahAktif={jumlahAktif}
          onHapusSemua={() => onUbah({ kecamatan: null, saring: 'semua' })}
        >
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
          <div
            role="group"
            aria-label="Saringan cepat"
            className="flex basis-full flex-wrap gap-2 md:order-2"
          >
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
        </FilterLipat>
        <Tombol
          varian="sekunder"
          onClick={onEkspor}
          memproses={memprosesEkspor}
          className="md:order-1"
        >
          Ekspor Excel
        </Tombol>
      </div>
    </section>
  );
};

export default SaringKantor;

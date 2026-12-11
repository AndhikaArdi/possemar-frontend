import IsianTeks from '@components/IsianTeks';
import KolomPilihan from '@components/KolomPilihan';
import { KELOMPOK_AKSI } from '@data/logAdmin';

// Filter Log Aktivitas (6.3): admin, kelompok aksi, dari, sampai. "Sasaran" dan "Unduh CSV" di
// kanvas tidak dibangun ([DIPUTUSKAN 2026-11-25]). onUbah({kunci: nilai}).
const FilterLog = ({ p, admin, galatTanggal, onUbah }) => (
  <section
    aria-label="Saring log"
    className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3 rounded-kotak border border-garis bg-putih p-4"
  >
    <KolomPilihan
      label="Admin"
      pilihan={[
        { nilai: '', label: 'Semua admin' },
        ...admin.map((a) => ({ nilai: String(a.id), label: a.nama })),
      ]}
      value={p.admin === null ? '' : String(p.admin)}
      onChange={(e) => onUbah({ admin: e.target.value || null })}
    />
    <KolomPilihan
      label="Aksi"
      pilihan={[
        { nilai: '', label: 'Semua aksi' },
        ...KELOMPOK_AKSI.map((k) => ({ nilai: k.nilai, label: k.label })),
      ]}
      value={p.aksi ?? ''}
      onChange={(e) => onUbah({ aksi: e.target.value || null })}
    />
    <IsianTeks
      label="Dari"
      type="date"
      value={p.dari}
      onChange={(e) => onUbah({ dari: e.target.value || null })}
    />
    <IsianTeks
      label="Sampai"
      type="date"
      value={p.sampai}
      onChange={(e) => onUbah({ sampai: e.target.value || null })}
      galat={galatTanggal}
    />
  </section>
);

export default FilterLog;

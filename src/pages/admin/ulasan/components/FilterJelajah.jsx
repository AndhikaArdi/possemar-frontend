import FilterLipat from '@admin/components/FilterLipat';
import ChipPilihan from '@components/ChipPilihan';
import IsianTeks from '@components/IsianTeks';
import KolomPilihan from '@components/KolomPilihan';
import { ASPEK, ASPEK_LAINNYA, LABEL_SENTIMEN } from '@data/aspek';
import { BATAS } from '@data/batas';
import { KECAMATAN } from '@data/kecamatan';
import {
  chipFilterJelajah,
  HAPUS_SEMUA_JELAJAH,
  SENTIMEN,
  STATUS_ANALISIS,
  STATUS_TAMPIL,
  URUT_ULASAN,
} from '@helpers/jelajahUlasan';
import { useIsianTertunda } from '@hooks/useIsianTertunda';

const LABEL = 'filter';
const BINTANG = [1, 2, 3, 4, 5];
const PILIHAN_ASPEK = [
  { nilai: '', label: 'Semua aspek' },
  ...[...ASPEK, ASPEK_LAINNYA].map((a) => ({ nilai: a.kode, label: a.labelPendek })),
];
const PILIHAN_SENTIMEN = [
  { nilai: '', label: 'Semua sentimen' },
  ...SENTIMEN.map((s) => ({
    nilai: s,
    label: LABEL_SENTIMEN[s][0].toUpperCase() + LABEL_SENTIMEN[s].slice(1),
  })),
];
const PILIHAN_ANALISIS = [{ nilai: '', label: 'Semua' }, ...STATUS_ANALISIS];

const hapusTanpaKataKunci = Object.fromEntries(
  Object.entries(HAPUS_SEMUA_JELAJAH).filter(([kunci]) => kunci !== 'q'),
);

const tambah = (daftar, nilai) => (nilai ? [...daftar, Number(nilai)] : daftar);

// Form filter Jelajah Ulasan (fitur_admin_jelajah_ulasan.md 2; kanvas): kata kunci (jeda 300 ms),
// kecamatan dan kantor pos (pilihan ganda lewat "tambah" + chip), aspek, sentimen, bintang
// (bisa beberapa), status tampil, status analisis, rentang tanggal, urutan. Di bawahnya chip
// "Filter aktif" + "Hapus semua". p = bacaParamJelajah; kantor = [{id, nama}] untuk pilihan.
// Layar sempit: semua kecuali kata kunci dilipat ke tombol "Filter (n)" (FilterLipat).
const FilterJelajah = ({ p, kantor, onUbah }) => {
  const [teks, setTeks] = useIsianTertunda(p.q, (q) => onUbah({ q }));
  const namaKantor = (id) => kantor.find((k) => k.id === id)?.nama ?? null;
  const chip = chipFilterJelajah(p, namaKantor);
  // Di layar sempit kata kunci tetap terlihat, jadi tidak dihitung di "Filter (n)"
  const jumlahAktif = chip.filter((c) => c.kunci !== 'q').length;
  const pilihKecamatan = [
    { nilai: '', label: p.kecamatan.length ? 'Tambah kecamatan…' : 'Semua kecamatan' },
    ...KECAMATAN.filter((k) => !p.kecamatan.includes(k.id)).map((k) => ({
      nilai: String(k.id),
      label: k.nama,
    })),
  ];
  const pilihKantor = [
    { nilai: '', label: p.kantor.length ? 'Tambah kantor pos…' : 'Semua kantor pos' },
    ...kantor
      .filter((k) => !p.kantor.includes(k.id))
      .map((k) => ({ nilai: String(k.id), label: k.nama })),
  ];

  return (
    <form
      role="search"
      aria-label="Filter ulasan"
      onSubmit={(e) => e.preventDefault()}
      className="flex flex-col gap-3 rounded-kotak border border-garis bg-putih p-4"
    >
      <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] items-end gap-2.5">
        <IsianTeks
          type="search"
          label="Kata kunci"
          gayaLabel={LABEL}
          placeholder="mis. juru parkir"
          maxLength={BATAS.kataKunciJelajah.maks}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          className="col-span-full md:col-span-2"
        />
        <FilterLipat jumlahAktif={jumlahAktif} onHapusSemua={() => onUbah(hapusTanpaKataKunci)}>
          <KolomPilihan
            label="Kecamatan"
            gayaLabel={LABEL}
            pilihan={pilihKecamatan}
            value=""
            onChange={(e) => onUbah({ kecamatan: tambah(p.kecamatan, e.target.value) })}
          />
          <KolomPilihan
            label="Kantor pos"
            gayaLabel={LABEL}
            pilihan={pilihKantor}
            value=""
            onChange={(e) => onUbah({ kantor: tambah(p.kantor, e.target.value) })}
          />
          <KolomPilihan
            label="Aspek"
            gayaLabel={LABEL}
            pilihan={PILIHAN_ASPEK}
            value={p.aspek ?? ''}
            onChange={(e) => onUbah({ aspek: e.target.value || null })}
          />
          <KolomPilihan
            label="Sentimen"
            gayaLabel={LABEL}
            pilihan={PILIHAN_SENTIMEN}
            value={p.sentimen ?? ''}
            onChange={(e) => onUbah({ sentimen: e.target.value || null })}
          />
          <KolomPilihan
            label="Status"
            gayaLabel={LABEL}
            pilihan={STATUS_TAMPIL}
            value={p.tampil}
            onChange={(e) => onUbah({ tampil: e.target.value, buka: null })}
          />
          <KolomPilihan
            label="Status analisis"
            gayaLabel={LABEL}
            pilihan={PILIHAN_ANALISIS}
            value={p.analisis ?? ''}
            onChange={(e) => onUbah({ analisis: e.target.value || null })}
          />
          <IsianTeks
            type="date"
            label="Dari tanggal"
            gayaLabel={LABEL}
            value={p.dari ?? ''}
            max={p.sampai ?? undefined}
            onChange={(e) => onUbah({ dari: e.target.value || null })}
          />
          <IsianTeks
            type="date"
            label="Sampai tanggal"
            gayaLabel={LABEL}
            value={p.sampai ?? ''}
            min={p.dari ?? undefined}
            onChange={(e) => onUbah({ sampai: e.target.value || null })}
          />
          <KolomPilihan
            label="Urutkan"
            gayaLabel={LABEL}
            pilihan={URUT_ULASAN}
            value={p.urut}
            onChange={(e) => onUbah({ urut: e.target.value })}
          />
          <div
            role="group"
            aria-label="Bintang"
            className="col-span-full flex flex-wrap items-center gap-2"
          >
            <span className="text-12 font-bold text-teks-2">Bintang</span>
            {BINTANG.map((b) => (
              <ChipPilihan
                key={b}
                terpilih={p.bintang.includes(b)}
                onClick={() =>
                  onUbah({
                    bintang: p.bintang.includes(b)
                      ? p.bintang.filter((x) => x !== b)
                      : [...p.bintang, b].sort(),
                  })
                }
              >
                {b}★ <span className="sr-only">bintang</span>
              </ChipPilihan>
            ))}
          </div>
        </FilterLipat>
      </div>
      {chip.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-12 text-teks-2">Filter aktif:</span>
          {chip.map((c) => (
            <ChipPilihan
              key={c.kunci}
              onHapus={() => onUbah(c.hapus)}
              labelHapus={`Hapus filter ${c.label}`}
            >
              {c.label}
            </ChipPilihan>
          ))}
          <button
            type="button"
            onClick={() => onUbah(HAPUS_SEMUA_JELAJAH)}
            className="min-h-9 px-2 text-13 font-bold text-sogan hover:underline"
          >
            Hapus semua
          </button>
        </div>
      )}
    </form>
  );
};

export default FilterJelajah;

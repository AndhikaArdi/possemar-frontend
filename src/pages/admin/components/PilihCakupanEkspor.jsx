import KolomPilihan from '@components/KolomPilihan';
import { ASPEK, ASPEK_LAINNYA } from '@data/aspek';
import { CAKUPAN_EKSPOR } from '@data/ekspor';
import { KECAMATAN } from '@data/kecamatan';

const CENTANG = 'size-4 shrink-0 accent-sogan';
const GALAT = 'text-13 font-semibold text-bahaya';
const PILIH_KEC = [
  { nilai: '', label: 'Pilih kecamatan' },
  ...KECAMATAN.map((k) => ({ nilai: String(k.id), label: k.nama })),
];
const PILIH_ASPEK = [
  { nilai: '', label: 'Pilih aspek' },
  ...[...ASPEK, ASPEK_LAINNYA].map((a) => ({ nilai: a.kode, label: a.labelPendek })),
];

// Bagian Cakupan dialog Ekspor: pilihan cakupan + isian lanjutan (kecamatan, 2–16 kecamatan,
// kantor pos, aspek). Dipisah dari DialogEkspor karena ukuran berkas; keadaan ada di dialog.
const PilihCakupanEkspor = ({ form, galat, pilihKantor, onUbah, onGanti }) => (
  <>
    <KolomPilihan
      label="Cakupan"
      pilihan={CAKUPAN_EKSPOR}
      value={form.cakupan}
      onChange={(e) => onUbah({ cakupan: e.target.value })}
    />
    {form.cakupan === 'kecamatan' && (
      <KolomPilihan
        label="Kecamatan"
        pilihan={PILIH_KEC}
        value={String(form.kecamatan ?? '')}
        onChange={(e) => onUbah({ kecamatan: e.target.value })}
        galat={galat.kecamatan}
      />
    )}
    {form.cakupan === 'beberapa' && (
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-13 font-bold">Kecamatan (2–16)</legend>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 sm:grid-cols-3">
          {KECAMATAN.map((k) => (
            <label key={k.id} className="flex items-center gap-2 text-14">
              <input
                type="checkbox"
                className={CENTANG}
                checked={form.beberapa.includes(k.id)}
                onChange={() => onGanti('beberapa', form.beberapa, k.id)}
              />
              {k.nama}
            </label>
          ))}
        </div>
        {galat.beberapa && <p className={GALAT}>{galat.beberapa}</p>}
      </fieldset>
    )}
    {form.cakupan === 'kantor_pos' && (
      <KolomPilihan
        label="Kantor pos"
        pilihan={pilihKantor}
        value={String(form.kantor ?? '')}
        onChange={(e) => onUbah({ kantor: e.target.value })}
        galat={galat.kantor}
      />
    )}
    {form.cakupan === 'aspek' && (
      <KolomPilihan
        label="Aspek"
        pilihan={PILIH_ASPEK}
        value={form.aspek ?? ''}
        onChange={(e) => onUbah({ aspek: e.target.value })}
        galat={galat.aspek}
      />
    )}
  </>
);

export default PilihCakupanEkspor;

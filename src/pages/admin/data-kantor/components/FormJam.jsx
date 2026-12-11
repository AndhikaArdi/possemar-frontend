import { HARI_FORM, MAKS_RENTANG, rentangBaru, tambahRentang } from '@helpers/kantorTarget';

const ISIAN =
  'h-9 w-[4.5rem] rounded-isian border border-garis-isian bg-putih px-2 text-center text-14 tabular-nums disabled:bg-gading';

// Form jam operasional per hari (2, [DIPUTUSKAN 2026-11-25]): semua rentang per hari, "+ Tambah
// rentang" maks. 3, centang Tutup; jam ditulis 08.00. form = formDariJam; onUbah(kunci, hari).
// galat = {kunciHari: pesan} dari jamDariForm.
const FormJam = ({ form, onUbah, galat = {} }) => (
  <div className="flex flex-col gap-2">
    {HARI_FORM.map(({ kunci, label }) => {
      const h = form[kunci];
      const ubahRentang = (i, kolom, nilai) =>
        onUbah(kunci, {
          ...h,
          rentang: h.rentang.map((r, j) => (j === i ? { ...r, [kolom]: nilai } : r)),
        });
      return (
        <fieldset
          key={kunci}
          aria-describedby={galat[kunci] ? `galat-jam-${kunci}` : undefined}
          className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-start gap-x-2 gap-y-1"
        >
          <legend className="sr-only">{label}</legend>
          <span aria-hidden="true" className="pt-2 text-13 font-semibold">
            {label}
          </span>
          <div className="flex flex-col gap-1.5">
            {h.rentang.map((r, i) => {
              const ke = h.rentang.length > 1 ? ` rentang ${i + 1}` : '';
              return (
                <div key={r.id} className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="08.00"
                    aria-label={`Jam buka ${label}${ke}`}
                    value={r.buka}
                    disabled={h.tutup}
                    onChange={(e) => ubahRentang(i, 'buka', e.target.value)}
                    className={ISIAN}
                  />
                  <span aria-hidden="true">–</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="15.00"
                    aria-label={`Jam tutup ${label}${ke}`}
                    value={r.tutup}
                    disabled={h.tutup}
                    onChange={(e) => ubahRentang(i, 'tutup', e.target.value)}
                    className={ISIAN}
                  />
                  {h.rentang.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onUbah(kunci, { ...h, rentang: h.rentang.filter((_, j) => j !== i) })
                      }
                      aria-label={`Hapus rentang ${i + 1} ${label}`}
                      className="flex size-8 items-center justify-center rounded-tombol text-teks-2 hover:bg-gading"
                    >
                      <span aria-hidden="true">✕</span>
                    </button>
                  )}
                </div>
              );
            })}
            <div className="flex flex-wrap items-center gap-3 text-13">
              {!h.tutup && h.rentang.length < MAKS_RENTANG && (
                <button
                  type="button"
                  onClick={() => onUbah(kunci, tambahRentang(h))}
                  aria-label={`Tambah rentang ${label}`}
                  className="font-bold text-sogan hover:underline"
                >
                  + Tambah rentang
                </button>
              )}
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={h.tutup}
                  onChange={(e) =>
                    onUbah(kunci, {
                      tutup: e.target.checked,
                      rentang: e.target.checked ? [] : [rentangBaru()],
                    })
                  }
                  className="size-4 accent-sogan"
                />
                Tutup<span className="sr-only"> hari {label}</span>
              </label>
            </div>
            {galat[kunci] && (
              <p id={`galat-jam-${kunci}`} className="text-13 font-semibold text-bahaya">
                {galat[kunci]}
              </p>
            )}
          </div>
        </fieldset>
      );
    })}
  </div>
);

export default FormJam;

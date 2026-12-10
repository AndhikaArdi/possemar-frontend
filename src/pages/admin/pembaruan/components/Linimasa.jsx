import { jamWib } from '@helpers/pekerjaan';

const WARNA_LINIMASA = { info: 'bg-data-positif', peringatan: 'bg-emas', galat: 'bg-bahaya' };
// Linimasa pekerjaan (PekerjaanDetail.linimasa), terbaru di atas. Dipakai kartu kemajuan Perbarui
// Data dan detail run di Riwayat.
const Linimasa = ({ daftar }) => (
  <div className="flex flex-col gap-2">
    <h3 className="text-15 font-extrabold">Linimasa</h3>
    <ol className="flex flex-col gap-2">
      {[...daftar].reverse().map((l) => (
        <li key={`${l.pada}-${l.teks}`} className="flex items-start gap-3 text-14">
          <time dateTime={l.pada} className="w-11 shrink-0 text-teks-2 tabular-nums">
            {jamWib(l.pada)}
          </time>
          <span
            aria-hidden="true"
            className={`mt-1.5 size-2 shrink-0 rounded-full ${WARNA_LINIMASA[l.jenis] ?? WARNA_LINIMASA.info}`}
          />
          <span className={l.jenis === 'galat' ? 'text-bahaya' : 'text-teks'}>{l.teks}</span>
        </li>
      ))}
    </ol>
  </div>
);

export default Linimasa;

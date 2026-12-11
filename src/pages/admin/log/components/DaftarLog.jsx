import Lencana from '@components/Lencana';
import { WARNA_AKSI } from '@data/logAdmin';
import { tanggalJam } from '@helpers/format';
import { labelAdminLog, ringkasRincian, sasaranLog } from '@helpers/logAdmin';

const KOLOM =
  'grid grid-cols-[150px_150px_200px_minmax(160px,1fr)_minmax(220px,2fr)_24px] items-center gap-2.5';

// Baris Log Aktivitas (6.3): tombol yang membuka rincian JSON apa adanya. terbuka = id baris.
const DaftarLog = ({ daftar, terbuka, onBuka }) => (
  <div className="overflow-x-auto">
    <div className="min-w-[960px]">
      <div
        aria-hidden="true"
        className={`${KOLOM} bg-gading px-5 py-2.5 text-12 font-bold text-teks-2`}
      >
        <span>Waktu</span>
        <span>Admin</span>
        <span>Aksi</span>
        <span>Sasaran</span>
        <span>Rincian</span>
        <span />
      </div>
      {daftar.length === 0 && (
        <p className="px-5 py-6 text-center text-14 text-teks-2">Tidak ada log yang cocok.</p>
      )}
      <ul aria-label="Log aktivitas">
        {daftar.map((l) => {
          const buka = l.id === terbuka;
          const idRincian = `rincian-log-${l.id}`;
          return (
            <li key={l.id} className="border-t border-garis-pemisah">
              <button
                type="button"
                aria-expanded={buka}
                aria-controls={idRincian}
                onClick={() => onBuka(buka ? null : l.id)}
                className={`${KOLOM} w-full px-5 py-2.5 text-left text-14 ${buka ? 'bg-gading' : 'bg-putih hover:bg-gading'}`}
              >
                <span>{tanggalJam(l.dibuat_pada).replace(' WIB', '')}</span>
                <span className="truncate">{labelAdminLog(l)}</span>
                <span>
                  <Lencana warna={WARNA_AKSI[l.aksi] ?? 'abu'}>
                    <span className="font-mono">{l.aksi}</span>
                  </Lencana>
                </span>
                <span className="truncate">{sasaranLog(l)}</span>
                <span className="truncate text-teks-isi">{ringkasRincian(l)}</span>
                <span aria-hidden="true">{buka ? '▾' : '▸'}</span>
              </button>
              {buka && (
                <div id={idRincian} className="bg-gading px-5 pb-3">
                  <pre className="overflow-x-auto rounded-isian border border-garis bg-putih p-3 font-mono text-12">
                    {l.rincian ? JSON.stringify(l.rincian, null, 2) : 'Tidak ada rincian.'}
                  </pre>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  </div>
);

export default DaftarLog;

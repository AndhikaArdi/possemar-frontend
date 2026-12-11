import Tombol from '@components/Tombol';
import { angka, tanggalPendek } from '@helpers/format';
import { LABEL_JENIS_PEKERJAAN, teksPenanda } from '@helpers/pekerjaan';
import { STATUS_PEKERJAAN } from '@helpers/riwayat';

const KOTAK = 'flex flex-col gap-1 rounded-isian border border-garis bg-gading px-3 py-3';

// "Status data" (2 no. 7, A-21): Perbarui Data dan Update Analisis terakhir, ulasan perlu
// dianalisis, pekerjaan berjalan (dipoll 5 detik). Tombol ke Pembaruan Data hanya Admin/Superuser.
const StatusData = ({ status, bolehJalankan, onBuka, onBukaPekerjaan }) => {
  const p = status.perbarui_terakhir;
  const a = status.analisis_terakhir;
  const aktif = status.pekerjaan_aktif;
  return (
    <section
      aria-labelledby="judul-status-data"
      className="flex min-w-0 flex-[2_1_360px] flex-col gap-3.5 rounded-kotak border border-garis bg-putih p-5"
    >
      <h2 id="judul-status-data" className="text-17 font-extrabold">
        Status data
      </h2>
      {aktif && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-isian border border-kuning-garis bg-kuning px-3 py-2.5 text-14 text-kuning-teks"
        >
          <span className="font-bold">{teksPenanda(aktif)}</span>
          <button
            type="button"
            onClick={() => onBukaPekerjaan(aktif)}
            className="font-bold underline"
          >
            Lihat kemajuan
          </button>
        </div>
      )}
      <div className={KOTAK}>
        <span className="text-13 text-teks-2">Perbarui Data terakhir</span>
        {p ? (
          <>
            <span className="text-15 font-bold">{tanggalPendek(p.selesai)} · selesai</span>
            <span className="text-13 text-teks-isi">
              +{angka(p.review_baru)} review baru · {angka(p.review_hilang)} tidak muncul lagi
            </span>
          </>
        ) : (
          <span className="text-15 font-bold">Belum pernah</span>
        )}
      </div>
      <div className={KOTAK}>
        <span className="text-13 text-teks-2">Update Analisis terakhir</span>
        {a ? (
          <span className="text-15 font-bold">
            {tanggalPendek(a.selesai)} · {a.pemicu === 'cron' ? 'otomatis (cron)' : 'oleh admin'}
            {a.status !== 'selesai' && ` · ${STATUS_PEKERJAAN[a.status]?.label ?? a.status}`}
          </span>
        ) : (
          <span className="text-15 font-bold">Belum pernah</span>
        )}
        <span className="text-13 text-teks-isi">
          <strong>{angka(status.perlu_dianalisis)}</strong> review menunggu dianalisis
        </span>
      </div>
      {bolehJalankan ? (
        <div className="flex flex-wrap gap-2.5">
          <Tombol
            varian="sekunder"
            onClick={() => onBuka('/dashboard-admin/pembaruan')}
            className="flex-[1_1_140px]"
          >
            {LABEL_JENIS_PEKERJAAN.perbarui_data}
          </Tombol>
          <Tombol
            onClick={() => onBuka('/dashboard-admin/pembaruan?tab=analisis')}
            className="flex-[1_1_140px]"
          >
            Perbarui analisis
          </Tombol>
        </div>
      ) : (
        <p className="text-13 text-teks-2">
          Peran Pemantau hanya bisa melihat{' '}
          <button
            type="button"
            onClick={() => onBuka('/dashboard-admin/pembaruan?tab=riwayat')}
            className="font-bold text-sogan underline"
          >
            riwayat pembaruan
          </button>
          .
        </p>
      )}
    </section>
  );
};

export default StatusData;

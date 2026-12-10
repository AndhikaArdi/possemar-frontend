import { LABEL_JENIS_PEKERJAAN, teksPenanda } from '@helpers/pekerjaan';
import { usePekerjaanAktif } from '@hooks/usePekerjaanAktif';

// Penanda pekerjaan berjalan di bilah atas semua halaman admin (sisi_admin.md 5):
// "Perbarui Data: menyimpan 37/120". A-75 dipanggil tiap 15 detik (5 detik di Pembaruan Data,
// lewat query yang sama). Klik membuka halaman kemajuannya; tidak dirender bila tidak ada pekerjaan.
const PenandaPekerjaan = ({ onBuka }) => {
  const aktif = usePekerjaanAktif();
  const p = aktif.data;
  if (!p) return null;
  const teks = teksPenanda(p);
  return (
    <button
      type="button"
      onClick={() => onBuka(p)}
      aria-label={`${teks}. Buka kemajuan ${LABEL_JENIS_PEKERJAAN[p.jenis] ?? 'pekerjaan'}`}
      className="inline-flex min-h-10 max-w-full items-center gap-2 rounded-full border border-kuning-garis bg-kuning px-3.5 text-13 font-bold text-kuning-teks hover:brightness-95"
    >
      <span aria-hidden="true" className="relative flex size-2.5 shrink-0">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emas opacity-60 motion-reduce:animate-none" />
        <span className="relative inline-flex size-2.5 rounded-full bg-emas" />
      </span>
      <span className="truncate" aria-hidden="true">
        {teks}
      </span>
    </button>
  );
};

export default PenandaPekerjaan;

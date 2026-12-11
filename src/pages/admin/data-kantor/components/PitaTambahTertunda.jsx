import Tombol from '@components/Tombol';
import { pendekkanPlaceId } from '@helpers/pekerjaan';
import { useTambahBelumDisimpan } from '@hooks/data/admin/kantorPos';
import { usePekerjaanAktif } from '@hooks/usePekerjaanAktif';

// Pita di atas tabel: run Tambah kantor pos yang masih berjalan, atau hasil yang belum disimpan,
// agar dialognya bisa dibuka ulang (fitur_admin_kantor_pos.md 4 no. 5). onBuka(idPekerjaan).
const PitaTambahTertunda = ({ onBuka }) => {
  const aktif = usePekerjaanAktif();
  const belum = useTambahBelumDisimpan();
  const berjalan = aktif.data?.jenis === 'tambah_kantor' ? aktif.data : null;
  const p = berjalan ?? belum.data ?? null;
  if (!p) return null;
  const r = p.ringkasan ?? {};
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-kotak border border-kuning-garis bg-kuning px-4 py-3 text-14 text-kuning-teks"
    >
      <span>
        {berjalan ? (
          'Run Tambah kantor pos sedang berjalan.'
        ) : (
          <>
            Hasil Tambah kantor pos belum disimpan: <strong>{r.nama ?? 'kantor pos'}</strong>
            {r.place_id ? ` (Place ID ${pendekkanPlaceId(r.place_id)})` : ''}.
          </>
        )}
      </span>
      <Tombol ukuran="sedang" varian="sekunder" onClick={() => onBuka(p.id)}>
        {berjalan ? 'Lihat kemajuan' : 'Buka pratinjau'}
      </Tombol>
    </div>
  );
};

export default PitaTambahTertunda;

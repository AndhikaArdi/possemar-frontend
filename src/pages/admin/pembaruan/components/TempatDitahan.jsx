import { useState } from 'react';
import Tombol from '@components/Tombol';
import { angka } from '@helpers/format';
import { beritahu } from '@helpers/notifikasi';
import { useSetujuiTempat } from '@hooks/data/admin/pekerjaan';

// Tempat berstatus ditahan setelah Perbarui Data (fitur_perbarui_data.md 14). Setujui = A-72
// (pekerjaan persetujuan_tempat, ikut kunci bersama); Lewati = data lama tetap dipakai, hanya
// disembunyikan dari daftar ini (tidak ada endpoint).
const TempatDitahan = ({ pekerjaanId, daftar, bolehJalankan, kunciBerjalan }) => {
  const setujui = useSetujuiTempat();
  const [dilewati, setDilewati] = useState([]);
  const tampil = daftar.filter((b) => !dilewati.includes(b.kantor.id));
  if (!tampil.length) return null;

  const setujuiTempat = async (b) => {
    await setujui.mutateAsync({ pekerjaanId, kantorId: b.kantor.id });
    beritahu.berhasil(`Data baru ${b.kantor.nama} sedang disimpan.`);
  };

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-15 font-extrabold">Tempat ditahan ({angka(tampil.length)})</h3>
      <p className="text-13 text-teks-2">
        Review aktif tempat ini akan turun lebih dari 50%. Data lama tetap dipakai sampai Anda
        menyetujui. Lewati = biarkan data lama.
      </p>
      <ul className="flex flex-col divide-y divide-garis-pemisah rounded-isian border border-garis">
        {tampil.map((b) => (
          <li key={b.kantor.id} className="flex flex-wrap items-center justify-between gap-3 p-3">
            <span className="flex flex-col">
              <span className="font-bold">{b.kantor.nama}</span>
              <span className="text-13 text-teks-2">{b.pesan ?? 'Ditahan'}</span>
            </span>
            {bolehJalankan && (
              <span className="flex gap-2">
                <Tombol
                  ukuran="sedang"
                  onClick={() => setujuiTempat(b)}
                  disabled={kunciBerjalan}
                  memproses={setujui.isPending && setujui.variables?.kantorId === b.kantor.id}
                >
                  Setujui
                </Tombol>
                <Tombol
                  ukuran="sedang"
                  varian="sekunder"
                  onClick={() => setDilewati((d) => [...d, b.kantor.id])}
                >
                  Lewati
                </Tombol>
              </span>
            )}
          </li>
        ))}
      </ul>
      {kunciBerjalan && bolehJalankan && (
        <p className="text-12 text-teks-2">
          Setujui aktif lagi setelah pekerjaan yang berjalan selesai.
        </p>
      )}
    </div>
  );
};

export default TempatDitahan;

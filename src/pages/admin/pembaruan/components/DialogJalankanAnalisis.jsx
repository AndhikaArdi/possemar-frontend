import { useState } from 'react';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { UKURAN_BATCH_ANALISIS } from '@data/batas';
import { angka } from '@helpers/format';
import { LABEL_JENIS_PEKERJAAN } from '@helpers/pekerjaan';
import { pesanGalat } from '@helpers/notifikasi';
import { useJalankanAnalisis } from '@hooks/data/admin/pekerjaan';

// Dialog konfirmasi Update Analisis (mode "biasa") dan Analisis ulang versi lama (mode
// "versi_lama"), fitur_update_analisis.md 3 dan 5. Idempotency-Key dibuat useMutasiIdempoten.
const DialogJalankanAnalisis = ({ mode, antrean, onTutup, onBerhasil }) => {
  const mulai = useJalankanAnalisis();
  const [galat, setGalat] = useState(null);
  const versiLama = mode === 'versi_lama';
  const jumlah = versiLama ? antrean.versi_lama.reduce((s, v) => s + v.jumlah, 0) : antrean.total;
  const batch = versiLama ? Math.ceil(jumlah / UKURAN_BATCH_ANALISIS) : antrean.perkiraan_batch;

  const kirim = async (e) => {
    e.preventDefault();
    setGalat(null);
    try {
      const { data } = await mulai.mutateAsync({ mode });
      onBerhasil(data);
    } catch (g) {
      if (g?.kode === 'PEKERJAAN_BERJALAN') {
        const jenis = g.rincian?.pekerjaan?.jenis;
        setGalat(
          `${LABEL_JENIS_PEKERJAAN[jenis] ?? 'Pekerjaan lain'} sedang berjalan. Tunggu sampai selesai.`,
        );
      } else {
        setGalat(pesanGalat(g));
      }
    }
  };

  return (
    <Modal
      terbuka
      onTutup={onTutup}
      judul={versiLama ? 'Analisis ulang versi lama?' : 'Jalankan Update Analisis?'}
    >
      <form noValidate onSubmit={kirim} className="flex flex-col gap-4">
        <ul className="flex flex-col gap-2 text-14 text-teks-isi">
          <li>
            <strong className="text-teks">{angka(jumlah)} review</strong> akan dianalisis dalam
            perkiraan {angka(batch)} batch (maks. {angka(UKURAN_BATCH_ANALISIS)} review per batch).
          </li>
          {versiLama && (
            <li>
              Hasil versi {antrean.versi_lama.map((v) => v.versi).join(', ')} diganti hasil model
              aktif{antrean.versi_aktif ? ` (${antrean.versi_aktif})` : ''}.
            </li>
          )}
          <li>Layanan ML bisa butuh sekitar 1 menit untuk bangun.</li>
          <li>
            Perbarui Data dan Tambah Kantor Pos tidak bisa dimulai sampai pekerjaan ini selesai.
            Halaman boleh ditutup setelah mulai; proses tetap berjalan.
          </li>
        </ul>

        {galat && (
          <p role="alert" className="text-14 font-semibold text-bahaya">
            {galat}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <Tombol type="button" varian="sekunder" onClick={onTutup}>
            Batal
          </Tombol>
          <Tombol type="submit" memproses={mulai.isPending}>
            {versiLama ? 'Mulai analisis ulang' : 'Mulai Update Analisis'}
          </Tombol>
        </div>
      </form>
    </Modal>
  );
};

export default DialogJalankanAnalisis;

import { useId, useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { BATAS_BIAYA_USD } from '@data/batas';
import { angka, desimal, tanggalJam, usd } from '@helpers/format';
import { LABEL_JENIS_PEKERJAAN } from '@helpers/pekerjaan';
import { pesanGalat } from '@helpers/notifikasi';
import { bacaAngka, galatIsianServer, periksaBiayaUsd } from '@helpers/validasi';
import { usePerbaruiData } from '@hooks/data/admin/pekerjaan';

// Dialog konfirmasi Perbarui Data (fitur_perbarui_data.md 7, 13). Idempotency-Key dibuat
// useMutasiIdempoten pada kiriman pertama dan dipakai ulang bila hasilnya tidak pasti.
const DialogPerbaruiData = ({ persiapan, onTutup, onBerhasil }) => {
  const mulai = usePerbaruiData();
  const idCentang = useId();
  const [batas, setBatas] = useState(desimal(persiapan.batas_bawaan_usd, 2));
  const [tetap, setTetap] = useState(false);
  const [perluTetap, setPerluTetap] = useState(!persiapan.jeda_lewat);
  const [galatBatas, setGalatBatas] = useState(null);
  const [galatUmum, setGalatUmum] = useState(null);
  const perkiraan = persiapan.perkiraan_biaya;

  const kirim = async (e) => {
    e.preventDefault();
    setGalatUmum(null);
    const pesan = periksaBiayaUsd(batas);
    setGalatBatas(pesan);
    if (pesan) return;
    try {
      const { data } = await mulai.mutateAsync({
        batas_biaya_usd: bacaAngka(batas),
        tetap_jalankan: perluTetap && tetap,
      });
      onBerhasil(data);
    } catch (g) {
      if (g?.kode === 'JEDA_BELUM_LEWAT') {
        setPerluTetap(true);
        setGalatUmum(
          `Perbarui Data terakhir selesai ${tanggalJam(g.rincian?.run_terakhir_selesai)}, belum 24 jam. Centang "Tetap jalankan" bila memang perlu.`,
        );
      } else if (g?.kode === 'PEKERJAAN_BERJALAN') {
        const jenis = g.rincian?.pekerjaan?.jenis;
        setGalatUmum(
          `${LABEL_JENIS_PEKERJAAN[jenis] ?? 'Pekerjaan lain'} sedang berjalan. Tunggu sampai selesai.`,
        );
      } else if (g?.kode === 'VALIDASI_GAGAL') {
        setGalatBatas(galatIsianServer(g).batas_biaya_usd ?? g.pesan);
      } else {
        setGalatUmum(pesanGalat(g));
      }
    }
  };

  return (
    <Modal terbuka onTutup={onTutup} judul="Jalankan Perbarui Data?">
      <form noValidate onSubmit={kirim} className="flex flex-col gap-4">
        <ul className="flex flex-col gap-2 text-14 text-teks-isi">
          <li>
            <strong className="text-teks">{angka(persiapan.target_aktif)} kantor pos</strong> di
            daftar target akan di-scrape di Apify.
          </li>
          <li>
            Perkiraan biaya maksimum:{' '}
            {perkiraan?.maks_usd !== null && perkiraan?.maks_usd !== undefined ? (
              <>
                <strong className="text-teks">{usd(perkiraan.maks_usd)}</strong> (rata-rata{' '}
                {angka(perkiraan.dasar_run)} run terakhir)
              </>
            ) : (
              `belum ada data biaya; batas bawaan ${usd(persiapan.batas_bawaan_usd)}`
            )}
            .
          </li>
          <li>Halaman boleh ditutup setelah mulai; proses tetap berjalan.</li>
        </ul>

        <IsianTeks
          name="batas_biaya_usd"
          label="Batas biaya (USD)"
          inputMode="decimal"
          value={batas}
          onChange={(e) => {
            setBatas(e.target.value);
            setGalatBatas(null);
          }}
          galat={galatBatas}
          keterangan={`Antara ${desimal(BATAS_BIAYA_USD.min, 2)} dan ${desimal(BATAS_BIAYA_USD.maks, 2)}. Dikirim ke Apify sebagai batas biaya run.`}
        />

        {perluTetap && (
          <label htmlFor={idCentang} className="flex items-start gap-2.5 text-14">
            <input
              id={idCentang}
              type="checkbox"
              checked={tetap}
              onChange={(e) => setTetap(e.target.checked)}
              className="mt-1 size-4 accent-sogan"
            />
            <span>
              Tetap jalankan walau belum 24 jam sejak run terakhir
              {persiapan.boleh_mulai_pada && (
                <span className="block text-13 text-teks-2">
                  Tanpa centang, boleh lagi mulai {tanggalJam(persiapan.boleh_mulai_pada)}.
                </span>
              )}
            </span>
          </label>
        )}

        {galatUmum && (
          <p role="alert" className="text-14 font-semibold text-bahaya">
            {galatUmum}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2">
          <Tombol type="button" varian="sekunder" onClick={onTutup}>
            Batal
          </Tombol>
          <Tombol type="submit" memproses={mulai.isPending} disabled={perluTetap && !tetap}>
            Mulai Perbarui Data
          </Tombol>
        </div>
      </form>
    </Modal>
  );
};

export default DialogPerbaruiData;

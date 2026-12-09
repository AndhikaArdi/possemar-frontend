import { useState } from 'react';
import { useNavigate } from 'react-router';
import IsianTeks from '@components/IsianTeks';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import TombolGoogle from '@components/TombolGoogle';
import { angka } from '@helpers/format';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import { useHapusAkun } from '@hooks/data/saya';

// Hapus akun dengan konfirmasi ulang: kata sandi (akun kata sandi) atau masuk ulang Google
// (akun Google saja). Berhasil → keluar dan ke Beranda.
const DialogHapusAkun = ({ pengguna, onTutup }) => {
  const hapus = useHapusAkun();
  const navigate = useNavigate();
  const akunGoogle = !pengguna.punya_kata_sandi;
  const [sandi, setSandi] = useState('');
  const [tokenGoogle, setTokenGoogle] = useState(null);
  const [galat, setGalat] = useState(null);
  const [galatUmum, setGalatUmum] = useState(null);

  const kirim = async (e) => {
    e.preventDefault();
    setGalatUmum(null);
    if (!akunGoogle && !sandi) {
      setGalat('Wajib diisi.');
      return;
    }
    if (akunGoogle && !tokenGoogle) {
      setGalat('Masuk ulang dengan Google dulu.');
      return;
    }
    setGalat(null);
    try {
      await hapus.mutateAsync(akunGoogle ? { id_token: tokenGoogle } : { kata_sandi: sandi });
      beritahu.berhasil('Akun dihapus.');
      navigate('/', { replace: true });
    } catch (g) {
      if (g?.kode !== 'KREDENSIAL_SALAH') {
        setGalatUmum(pesanGalat(g));
      } else if (akunGoogle) {
        setTokenGoogle(null);
        setGalat('Konfirmasi Google gagal. Akun belum dihapus.');
      } else {
        setGalat('Kata sandi salah. Akun belum dihapus.');
      }
    }
  };

  return (
    <Modal
      terbuka
      judul="Hapus akun?"
      onTutup={onTutup}
      bahaya
      tutupSaatKlikLuar={!hapus.isPending}
    >
      <form noValidate onSubmit={kirim} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2.5 text-15 leading-normal text-teks-isi">
          <p>
            <strong className="text-bahaya">{angka(pengguna.jumlah_ulasan)} ulasan</strong> milikmu
            akan terhapus permanen, beserta foto, tanda &quot;membantu&quot;, favorit, lokasi
            tersimpan, notifikasi, dan pesan diterima.
          </p>
          <p>
            Rating dan skor kantor pos yang pernah kamu ulas ikut berubah. Tindakan ini tidak bisa
            dibatalkan.
          </p>
        </div>

        {akunGoogle ? (
          <div className="flex flex-col gap-2">
            <p className="text-14 text-teks-2">
              Akunmu masuk dengan Google. Masuk ulang dengan Google untuk konfirmasi.
            </p>
            {tokenGoogle ? (
              <p role="status" className="text-14 font-semibold text-info-teks-2">
                ✓ Google sudah dikonfirmasi. Tekan Hapus akun untuk melanjutkan.
              </p>
            ) : (
              <div className="self-start">
                <TombolGoogle
                  jenis="konfirmasi"
                  onToken={(token) => {
                    setTokenGoogle(token);
                    setGalat(null);
                  }}
                />
              </div>
            )}
            {galat && (
              <p role="alert" className="text-13 font-semibold text-peringatan-teks-2">
                {galat}
              </p>
            )}
          </div>
        ) : (
          <IsianTeks
            label="Ketik kata sandimu untuk konfirmasi"
            type="password"
            autoComplete="current-password"
            value={sandi}
            onChange={(e) => {
              setSandi(e.target.value);
              setGalat(null);
            }}
            galat={galat}
          />
        )}

        {galatUmum && (
          <p role="alert" className="text-14 font-semibold text-bahaya">
            {galatUmum}
          </p>
        )}

        <div className="mt-1 flex flex-wrap justify-end gap-2.5">
          <Tombol varian="sekunder" onClick={onTutup} disabled={hapus.isPending}>
            Batal
          </Tombol>
          <Tombol type="submit" varian="bahaya" memproses={hapus.isPending}>
            Hapus akun
          </Tombol>
        </div>
      </form>
    </Modal>
  );
};

export default DialogHapusAkun;

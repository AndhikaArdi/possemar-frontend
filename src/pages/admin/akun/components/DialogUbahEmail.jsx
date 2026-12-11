import { useRef, useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { BATAS } from '@data/batas';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import { galatIsianServer, periksaEmail } from '@helpers/validasi';
import { useUbahAkunAdmin } from '@hooks/data/admin/akun';

// Ubah email akun lain (6.1 [DIPUTUSKAN 2026-11-25]; A-09 {email}). Email sendiri tidak bisa
// diubah sendiri, jadi dialog ini tidak dibuka untuk baris "Akun Anda".
const DialogUbahEmail = ({ akun, onTutup }) => {
  const ubah = useUbahAkunAdmin();
  const [email, setEmail] = useState(akun.email);
  const [galat, setGalat] = useState(null);
  const sedang = useRef(false);

  const kirim = async (e) => {
    e.preventDefault();
    const pesan = periksaEmail(email);
    setGalat(pesan);
    if (pesan || sedang.current) return;
    if (email.trim() === akun.email) {
      onTutup();
      return;
    }
    sedang.current = true;
    try {
      await ubah.mutateAsync({ id: akun.id, email: email.trim() });
      beritahu.berhasil(`Email ${akun.nama} diubah.`);
      onTutup();
    } catch (g) {
      setGalat(
        g?.kode === 'VALIDASI_GAGAL' ? (galatIsianServer(g).email ?? pesanGalat(g)) : pesanGalat(g),
      );
    } finally {
      sedang.current = false;
    }
  };

  return (
    <Modal terbuka onTutup={onTutup} judul={`Ubah email ${akun.nama}`}>
      <form noValidate onSubmit={kirim} className="flex flex-col gap-4">
        <IsianTeks
          label="Email"
          type="email"
          value={email}
          maxLength={BATAS.email.maks}
          onChange={(e) => setEmail(e.target.value)}
          keterangan="Pemilik akun masuk dengan email baru ini. Kata sandinya tidak berubah."
          galat={galat}
        />
        <div className="flex justify-end gap-2.5">
          <Tombol varian="sekunder" onClick={onTutup}>
            Batal
          </Tombol>
          <Tombol type="submit" memproses={ubah.isPending}>
            Simpan email
          </Tombol>
        </div>
      </form>
    </Modal>
  );
};

export default DialogUbahEmail;

import { useRef, useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { BATAS } from '@data/batas';
import { PERAN } from '@data/menuAdmin';
import { pesanGalat } from '@helpers/notifikasi';
import { galatIsianServer, periksaEmail, periksaTeks } from '@helpers/validasi';
import { useTambahAkunAdmin } from '@hooks/data/admin/akun';

const KET_PERAN = {
  admin: ['Admin', 'kelola data, moderasi, pembaruan'],
  pemantau: ['Pemantau', 'hanya melihat analisis dan mengekspor'],
  superuser: ['Superuser', 'semua, termasuk akun dan log'],
};
const URUT_PERAN = ['admin', 'pemantau', 'superuser'].filter((p) => PERAN.includes(p));

// Dialog "Tambah akun admin" (6.1, A-08). onBerhasil({akun, kata_sandi_sementara}) dipanggil
// sekali; induk menampilkan kata sandi sementara.
const DialogTambahAkun = ({ onTutup, onBerhasil }) => {
  const tambah = useTambahAkunAdmin();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [peran, setPeran] = useState('admin');
  const [galat, setGalat] = useState({});
  const [galatUmum, setGalatUmum] = useState(null);
  const sedang = useRef(false);

  const kirim = async (e) => {
    e.preventDefault();
    const baru = {
      nama: periksaTeks(nama, BATAS.namaAdmin) ?? undefined,
      email: periksaEmail(email) ?? undefined,
    };
    setGalat(baru);
    setGalatUmum(null);
    if (baru.nama || baru.email || sedang.current) return;
    sedang.current = true;
    try {
      const { data } = await tambah.mutateAsync({ nama: nama.trim(), email: email.trim(), peran });
      tambah.reset();
      onBerhasil(data);
    } catch (g) {
      if (g?.kode === 'VALIDASI_GAGAL') setGalat(galatIsianServer(g));
      else if (g?.kode === 'SUDAH_ADA') setGalat({ email: pesanGalat(g) });
      else setGalatUmum(pesanGalat(g));
    } finally {
      sedang.current = false;
    }
  };

  return (
    <Modal terbuka onTutup={onTutup} judul="Tambah akun admin" tutupSaatKlikLuar={false}>
      <form noValidate onSubmit={kirim} className="flex flex-col gap-4">
        <IsianTeks
          label="Nama"
          value={nama}
          maxLength={BATAS.namaAdmin.maks}
          onChange={(e) => setNama(e.target.value)}
          galat={galat.nama}
        />
        <IsianTeks
          label="Email"
          type="email"
          value={email}
          maxLength={BATAS.email.maks}
          onChange={(e) => setEmail(e.target.value)}
          keterangan="Dipakai untuk masuk; tidak tampil di sisi user."
          galat={galat.email}
        />
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-13 font-bold">Peran</legend>
          {URUT_PERAN.map((p) => (
            <label key={p} className="flex items-center gap-2.5 text-14">
              <input
                type="radio"
                name="peran-baru"
                value={p}
                checked={peran === p}
                onChange={() => setPeran(p)}
                className="size-4 accent-sogan"
              />
              <span>
                <strong>{KET_PERAN[p][0]}</strong> · {KET_PERAN[p][1]}
              </span>
            </label>
          ))}
        </fieldset>
        <p className="text-13 text-teks-2">
          Kata sandi sementara dibuat otomatis dan ditampilkan sekali. Pemilik akun wajib
          menggantinya saat pertama masuk.
        </p>
        {galatUmum && (
          <p role="alert" className="text-14 font-semibold text-bahaya">
            {galatUmum}
          </p>
        )}
        <div className="flex justify-end gap-2.5">
          <Tombol varian="sekunder" onClick={onTutup}>
            Batal
          </Tombol>
          <Tombol type="submit" memproses={tambah.isPending}>
            Buat akun
          </Tombol>
        </div>
      </form>
    </Modal>
  );
};

export default DialogTambahAkun;

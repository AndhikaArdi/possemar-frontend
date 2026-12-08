import { useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Tombol from '@components/Tombol';
import { BATAS } from '@data/batas';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import { galatIsianServer, periksaTeks } from '@helpers/validasi';
import { useUbahProfil } from '@hooks/data/saya';
import { useSesiUserStore } from '@stores/sesiUser';
import FotoProfil from './components/FotoProfil';

const periksaNama = (nilai) => periksaTeks(nilai, { ...BATAS.namaTampilan, wajib: true });

const FormNama = ({ nama }) => {
  const ubah = useUbahProfil();
  const [nilai, setNilai] = useState(nama);
  const [galat, setGalat] = useState(null);
  const berubah = nilai.trim() !== nama;

  // mutateAsync: form dipasang ulang (key = nama) setelah nama berganti, jadi callback mutate
  // milik form lama tidak akan terpanggil
  const simpan = async (e) => {
    e.preventDefault();
    const pesan = periksaNama(nilai);
    setGalat(pesan);
    if (pesan) return;
    try {
      await ubah.mutateAsync({ nama_tampilan: nilai.trim() });
      beritahu.berhasil('Nama tampilan disimpan.');
    } catch (g) {
      setGalat(galatIsianServer(g).nama_tampilan ?? pesanGalat(g));
    }
  };

  return (
    <form noValidate onSubmit={simpan} className="flex flex-col gap-3">
      <IsianTeks
        name="nama_tampilan"
        label="Nama tampilan (tampil di ulasan)"
        autoComplete="nickname"
        value={nilai}
        onChange={(e) => {
          setNilai(e.target.value);
          setGalat(null);
        }}
        galat={galat}
      />
      <Tombol type="submit" className="self-start" memproses={ubah.isPending} disabled={!berubah}>
        Simpan
      </Tombol>
    </form>
  );
};

const caraMasuk = (pengguna) =>
  [pengguna.punya_kata_sandi && 'Kata sandi', pengguna.google_terhubung && 'Google']
    .filter(Boolean)
    .join(' · ');

// Menu Profil: foto profil, nama tampilan, email (hanya untuk pemilik), cara masuk
const ProfilSaya = () => {
  const pengguna = useSesiUserStore((s) => s.pengguna);
  if (!pengguna) return null;

  return (
    <section aria-labelledby="judul-profil" className="flex max-w-[640px] flex-col gap-5">
      <h1 id="judul-profil" className="text-28 font-extrabold">
        Profil
      </h1>
      <div className="flex flex-col gap-5 rounded-kartu border border-garis bg-putih p-5 sm:p-6">
        <FotoProfil pengguna={pengguna} />
        <FormNama key={pengguna.nama_tampilan} nama={pengguna.nama_tampilan} />
        <dl className="flex flex-col gap-3 text-14">
          <div className="flex flex-col gap-1">
            <dt className="text-13 font-bold">Email</dt>
            <dd className="break-all">
              {pengguna.email} <span className="text-teks-2">· hanya terlihat oleh kamu</span>
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-13 font-bold">Cara masuk</dt>
            <dd>{caraMasuk(pengguna)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
};

export default ProfilSaya;

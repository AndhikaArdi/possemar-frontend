import { useState } from 'react';
import IsianSandi from '@components/IsianSandi';
import IsianTeks from '@components/IsianTeks';
import Tombol from '@components/Tombol';
import { BATAS } from '@data/batas';
import { pesanGalatAkun } from '@helpers/galatAkun';
import {
  galatIsianServer,
  periksaEmail,
  periksaIsian,
  periksaKataSandi,
  periksaTeks,
  periksaUlangiKataSandi,
} from '@helpers/validasi';
import { useDaftar } from '@hooks/data/akun';

const samaDenganEmail = (sandi, email) =>
  sandi.toLowerCase() === String(email).trim().toLowerCase();

const ATURAN = {
  nama_tampilan: (nilai) => periksaTeks(nilai, { ...BATAS.namaTampilan, wajib: true }),
  email: periksaEmail,
  kata_sandi: (nilai, semua) =>
    periksaKataSandi(nilai) ??
    (samaDenganEmail(nilai, semua.email) ? 'Kata sandi tidak boleh sama dengan email.' : null),
  ulang: (nilai, semua) => periksaUlangiKataSandi(nilai, semua.kata_sandi),
};

const KOSONG = { nama_tampilan: '', email: '', kata_sandi: '', ulang: '' };

const SyaratSandi = ({ terpenuhi }) =>
  terpenuhi ? (
    <span className="text-info-teks-2">✓ Minimal {BATAS.kataSandiUser.min} karakter</span>
  ) : (
    <>Minimal {BATAS.kataSandiUser.min} karakter</>
  );

// Galat umum (email terpakai, terlalu sering, jaringan) ditampilkan halaman lewat onGalat
const FormDaftar = ({ onGalat, onBerhasil }) => {
  const daftar = useDaftar();
  const [isian, setIsian] = useState(KOSONG);
  const [galat, setGalat] = useState({});
  const [emailTerpakai, setEmailTerpakai] = useState(false);

  const ubah = (nama) => (e) => {
    const nilai = e.target.value;
    setIsian((i) => ({ ...i, [nama]: nilai }));
    setGalat((g) => ({ ...g, [nama]: undefined }));
    if (nama === 'email') setEmailTerpakai(false);
  };

  const kirim = (e) => {
    e.preventDefault();
    onGalat(null);
    const hasil = periksaIsian(isian, ATURAN);
    setGalat(hasil.galat);
    if (!hasil.sah) {
      e.currentTarget.elements.namedItem(Object.keys(hasil.galat)[0])?.focus();
      return;
    }
    daftar.mutate(
      {
        nama_tampilan: isian.nama_tampilan.trim(),
        email: isian.email.trim(),
        kata_sandi: isian.kata_sandi,
      },
      {
        onSuccess: onBerhasil,
        onError: (g) => {
          if (g?.kode === 'VALIDASI_GAGAL') {
            setGalat(galatIsianServer(g));
            return;
          }
          setEmailTerpakai(g?.kode === 'EMAIL_TERPAKAI');
          onGalat(pesanGalatAkun(g));
        },
      },
    );
  };

  const jumlahSandi = Array.from(isian.kata_sandi).length;

  return (
    <form noValidate onSubmit={kirim} aria-label="Daftar" className="flex flex-col gap-3.5">
      <IsianTeks
        name="nama_tampilan"
        label="Nama tampilan"
        autoComplete="nickname"
        value={isian.nama_tampilan}
        onChange={ubah('nama_tampilan')}
        galat={galat.nama_tampilan}
        keterangan="Tampil di ulasan Anda. Bisa diubah nanti di Profil."
      />
      <IsianTeks
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        value={isian.email}
        onChange={ubah('email')}
        galat={galat.email}
        aria-invalid={emailTerpakai || galat.email ? true : undefined}
      />
      <IsianSandi
        name="kata_sandi"
        label="Kata sandi"
        autoComplete="new-password"
        value={isian.kata_sandi}
        onChange={ubah('kata_sandi')}
        galat={galat.kata_sandi}
        keterangan={<SyaratSandi terpenuhi={jumlahSandi >= BATAS.kataSandiUser.min} />}
      />
      <IsianTeks
        name="ulang"
        label="Ulangi kata sandi"
        type="password"
        autoComplete="new-password"
        value={isian.ulang}
        onChange={ubah('ulang')}
        galat={galat.ulang}
      />
      <Tombol type="submit" ukuran="besar" lebarPenuh memproses={daftar.isPending}>
        Daftar
      </Tombol>
      <p className="text-12 leading-normal text-teks-2">
        Email Anda tidak ditampilkan ke publik. Dengan mendaftar, Anda setuju ulasan yang Anda tulis
        tampil dengan nama tampilan di atas.
      </p>
    </form>
  );
};

export default FormDaftar;

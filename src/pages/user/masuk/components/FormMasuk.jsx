import { useState } from 'react';
import IsianSandi from '@components/IsianSandi';
import IsianTeks from '@components/IsianTeks';
import Tombol from '@components/Tombol';
import { pesanGalatAkun } from '@helpers/galatAkun';
import { galatIsianServer, periksaEmail, periksaIsian } from '@helpers/validasi';
import { useMasuk } from '@hooks/data/akun';

const ATURAN = {
  email: periksaEmail,
  kata_sandi: (nilai) => (nilai ? null : 'Wajib diisi.'),
};

// Galat umum (kredensial salah, terlalu sering, jaringan) ditampilkan halaman lewat onGalat
const FormMasuk = ({ onGalat, onBerhasil }) => {
  const masuk = useMasuk();
  const [isian, setIsian] = useState({ email: '', kata_sandi: '' });
  const [galat, setGalat] = useState({});
  const [kredensialSalah, setKredensialSalah] = useState(false);

  const ubah = (nama) => (e) => {
    const nilai = e.target.value;
    setIsian((i) => ({ ...i, [nama]: nilai }));
    setGalat((g) => ({ ...g, [nama]: undefined }));
  };

  const kirim = (e) => {
    e.preventDefault();
    onGalat(null);
    setKredensialSalah(false);
    const hasil = periksaIsian(isian, ATURAN);
    setGalat(hasil.galat);
    if (!hasil.sah) {
      e.currentTarget.elements.namedItem(Object.keys(hasil.galat)[0])?.focus();
      return;
    }
    masuk.mutate(
      { email: isian.email.trim(), kata_sandi: isian.kata_sandi },
      {
        onSuccess: onBerhasil,
        onError: (g) => {
          if (g?.kode === 'VALIDASI_GAGAL') {
            setGalat(galatIsianServer(g));
            return;
          }
          setKredensialSalah(g?.kode === 'KREDENSIAL_SALAH');
          onGalat(pesanGalatAkun(g));
        },
      },
    );
  };

  return (
    <form noValidate onSubmit={kirim} aria-label="Masuk" className="flex flex-col gap-3.5">
      <IsianTeks
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        value={isian.email}
        onChange={ubah('email')}
        galat={galat.email}
      />
      <IsianSandi
        name="kata_sandi"
        label="Kata sandi"
        autoComplete="current-password"
        value={isian.kata_sandi}
        onChange={ubah('kata_sandi')}
        galat={galat.kata_sandi}
        aria-invalid={kredensialSalah || galat.kata_sandi ? true : undefined}
      />
      <Tombol type="submit" ukuran="besar" lebarPenuh memproses={masuk.isPending}>
        Masuk
      </Tombol>
    </form>
  );
};

export default FormMasuk;

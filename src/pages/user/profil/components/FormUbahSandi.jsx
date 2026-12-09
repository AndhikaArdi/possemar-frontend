import { useState } from 'react';
import IsianSandi from '@components/IsianSandi';
import IsianTeks from '@components/IsianTeks';
import Tombol from '@components/Tombol';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import {
  galatIsianServer,
  periksaIsian,
  periksaKataSandi,
  periksaUlangiKataSandi,
} from '@helpers/validasi';
import { useGantiKataSandi } from '@hooks/data/saya';

const KOSONG = { kata_sandi_lama: '', kata_sandi_baru: '', ulang: '' };

const aturan = (email) => ({
  kata_sandi_lama: (nilai) => (nilai ? null : 'Wajib diisi.'),
  kata_sandi_baru: (nilai) =>
    periksaKataSandi(nilai) ??
    (nilai.toLowerCase() === String(email).toLowerCase()
      ? 'Kata sandi tidak boleh sama dengan email.'
      : null),
  ulang: (nilai, semua) => periksaUlangiKataSandi(nilai, semua.kata_sandi_baru),
});

// Ubah kata sandi. Berhasil → token baru disimpan; sesi di perangkat lain berakhir.
const FormUbahSandi = ({ email, onSelesai }) => {
  const ganti = useGantiKataSandi();
  const [isian, setIsian] = useState(KOSONG);
  const [galat, setGalat] = useState({});
  const [galatUmum, setGalatUmum] = useState(null);

  const ubah = (nama) => (e) => {
    const nilai = e.target.value;
    setIsian((i) => ({ ...i, [nama]: nilai }));
    setGalat((g) => ({ ...g, [nama]: undefined }));
  };

  const simpan = (e) => {
    e.preventDefault();
    setGalatUmum(null);
    const hasil = periksaIsian(isian, aturan(email));
    setGalat(hasil.galat);
    if (!hasil.sah) {
      e.currentTarget.elements.namedItem(Object.keys(hasil.galat)[0])?.focus();
      return;
    }
    ganti.mutate(
      { kata_sandi_lama: isian.kata_sandi_lama, kata_sandi_baru: isian.kata_sandi_baru },
      {
        onSuccess: () => {
          beritahu.berhasil('Kata sandi diubah. Perangkat lain perlu masuk lagi.');
          onSelesai();
        },
        onError: (g) => {
          if (g?.kode === 'KREDENSIAL_SALAH') {
            setGalat({ kata_sandi_lama: 'Kata sandi lama salah.' });
          } else if (g?.kode === 'VALIDASI_GAGAL') {
            setGalat(galatIsianServer(g));
          } else {
            setGalatUmum(pesanGalat(g));
          }
        },
      },
    );
  };

  return (
    <form
      noValidate
      onSubmit={simpan}
      aria-label="Ubah kata sandi"
      className="flex w-full flex-col gap-3.5"
    >
      <IsianSandi
        name="kata_sandi_lama"
        label="Kata sandi lama"
        autoComplete="current-password"
        value={isian.kata_sandi_lama}
        onChange={ubah('kata_sandi_lama')}
        galat={galat.kata_sandi_lama}
      />
      <IsianSandi
        name="kata_sandi_baru"
        label="Kata sandi baru"
        autoComplete="new-password"
        value={isian.kata_sandi_baru}
        onChange={ubah('kata_sandi_baru')}
        galat={galat.kata_sandi_baru}
        keterangan="Minimal 8 karakter dan tidak sama dengan email."
      />
      <IsianTeks
        name="ulang"
        label="Ulangi kata sandi baru"
        type="password"
        autoComplete="new-password"
        value={isian.ulang}
        onChange={ubah('ulang')}
        galat={galat.ulang}
      />
      {galatUmum && (
        <p role="alert" className="text-14 font-semibold text-bahaya">
          {galatUmum}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2.5">
        <Tombol varian="sekunder" onClick={onSelesai} disabled={ganti.isPending}>
          Batal
        </Tombol>
        <Tombol type="submit" memproses={ganti.isPending}>
          Simpan kata sandi
        </Tombol>
      </div>
    </form>
  );
};

export default FormUbahSandi;

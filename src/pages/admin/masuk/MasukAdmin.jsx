import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import IsianSandi from '@components/IsianSandi';
import IsianTeks from '@components/IsianTeks';
import Logo from '@components/Logo';
import Tombol from '@components/Tombol';
import { pesanGalatAkun } from '@helpers/galatAkun';
import { galatIsianServer, periksaEmail, periksaIsian } from '@helpers/validasi';
import { useMasukAdmin } from '@hooks/data/admin/akun';
import { useSisiAdmin } from '@hooks/useSisiAdmin';
import { RUTE_GANTI_SANDI_ADMIN, tujuanSetelahMasukAdmin } from '@routes/penjaga';

const KOSONG = { email: '', kata_sandi: '' };

const ATURAN = {
  email: periksaEmail,
  kata_sandi: (nilai) => (nilai ? null : 'Wajib diisi.'),
};

// Masuk Dashboard Admin (artboard "Masuk Admin"). Tanpa pendaftaran dan tanpa "Lupa kata sandi".
// Galat dari server selalu satu teks dari kode (email salah, sandi salah, nonaktif, terkunci sama).
const MasukAdmin = () => {
  useSisiAdmin();
  const [cari] = useSearchParams();
  const navigate = useNavigate();
  const masuk = useMasukAdmin();
  const [isian, setIsian] = useState(KOSONG);
  const [galat, setGalat] = useState({});
  const [galatUmum, setGalatUmum] = useState(null);
  const [kredensialSalah, setKredensialSalah] = useState(false);

  const ubah = (nama) => (e) => {
    const nilai = e.target.value;
    setIsian((i) => ({ ...i, [nama]: nilai }));
    setGalat((g) => ({ ...g, [nama]: undefined }));
  };

  const kirim = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setGalatUmum(null);
    setKredensialSalah(false);
    const hasil = periksaIsian(isian, ATURAN);
    setGalat(hasil.galat);
    if (!hasil.sah) {
      form.elements.namedItem(Object.keys(hasil.galat)[0])?.focus();
      return;
    }
    try {
      const { data } = await masuk.mutateAsync({
        email: isian.email.trim(),
        kata_sandi: isian.kata_sandi,
      });
      const tujuan = data.admin.wajib_ganti_sandi
        ? RUTE_GANTI_SANDI_ADMIN
        : tujuanSetelahMasukAdmin(cari);
      navigate(tujuan, { replace: true });
    } catch (g) {
      if (g?.kode === 'VALIDASI_GAGAL') {
        setGalat(galatIsianServer(g));
        return;
      }
      setKredensialSalah(g?.kode === 'KREDENSIAL_SALAH');
      setGalatUmum(pesanGalatAkun(g));
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-krem px-4 py-10 text-teks">
      <main id="konten" className="flex w-full max-w-[420px] flex-col gap-5">
        <div className="flex items-center justify-center gap-2.5">
          <Logo />
          <span className="rounded-label border border-garis-isian px-1.5 py-0.5 text-11 font-bold tracking-[0.08em] text-sogan uppercase">
            Admin
          </span>
        </div>

        <form
          noValidate
          onSubmit={kirim}
          aria-labelledby="judul-masuk-admin"
          className="flex flex-col gap-4 rounded-dialog border border-garis bg-putih p-5 shadow-[0_1px_2px_rgb(43_26_16/0.06)] sm:p-7"
        >
          <div>
            <h1 id="judul-masuk-admin" className="text-22 font-extrabold">
              Masuk Dashboard Admin
            </h1>
            <p className="mt-1.5 text-14 text-teks-2">
              Gunakan akun admin yang diberikan superuser.
            </p>
          </div>

          {galatUmum && (
            <div
              role="alert"
              className="rounded-isian border border-bahaya-garis bg-peringatan px-3.5 py-3 text-14 text-peringatan-teks"
            >
              {galatUmum}
            </div>
          )}

          <IsianTeks
            name="email"
            label="Email"
            type="email"
            autoComplete="username"
            inputMode="email"
            placeholder="nama@contoh.id"
            value={isian.email}
            onChange={ubah('email')}
            galat={galat.email}
            aria-invalid={kredensialSalah || galat.email ? true : undefined}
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
          <p className="text-13 text-teks-2">Bila gagal berkali-kali, coba lagi 15 menit lagi.</p>
          <p className="text-13 text-teks-2">
            Tidak ada pendaftaran. Lupa kata sandi? Hubungi superuser untuk mengatur ulang.
          </p>
        </form>
      </main>
    </div>
  );
};

export default MasukAdmin;

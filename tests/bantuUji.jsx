import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import * as apiAkunAdmin from '@apis/admin/akun';
import * as apiAkun from '@apis/akun';
import { AKUN_CONTOH } from '@apis/mock/db';
import { AKUN_ADMIN_CONTOH } from '@apis/mock/dbAdmin';
import queryClient from '@apis/queryClient';
import { masukAdmin } from '@stores/sesiAdmin';
import { masukUser } from '@stores/sesiUser';

export const tampilkanRute = (rute, alamat) => {
  const router = createMemoryRouter(rute, { initialEntries: [alamat] });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
};

export const masukUserUji = async () => {
  const isi = await apiAkun.masuk({ email: AKUN_CONTOH.email, kata_sandi: AKUN_CONTOH.kataSandi });
  masukUser(isi.data);
  return isi.data.pengguna;
};

export const masukAdminUji = async (peran, email) => {
  const akun = AKUN_ADMIN_CONTOH.find((a) => (email ? a.email === email : a.peran === peran));
  const isi = await apiAkunAdmin.masuk({ email: akun.email, kata_sandi: akun.kataSandi });
  masukAdmin(isi.data);
  return isi.data.admin;
};

// Impor semua halaman admin yang dimuat lazy, agar impor pertama tidak memakan batas waktu findBy/waitFor
export const muatHalamanAdmin = () =>
  Promise.all([
    import('@admin/LayoutAdmin'),
    import('@admin/GalatAdmin'),
    import('@admin/TidakDitemukanAdmin'),
    import('@admin/masuk/MasukAdmin'),
    import('@admin/profil/ProfilAdmin'),
    import('@admin/ringkasan/Ringkasan'),
    import('@admin/pembaruan/Pembaruan'),
    import('@admin/wilayah/PetaWilayahAdmin'),
    import('@admin/aspek/AnalisisAspek'),
    import('@admin/kantor/DaftarKantorAdmin'),
    import('@admin/kantor/DetailKantorAdmin'),
    import('@admin/ulasan/JelajahUlasan'),
    import('@admin/moderasi/Moderasi'),
    import('@admin/data-kantor/KantorTarget'),
    import('@admin/cetak/CetakLaporan'),
    import('@admin/akun/AkunAdmin'),
    import('@admin/log/LogAktivitas'),
  ]);

export const PERAN = Object.freeze(['superuser', 'admin', 'pemantau']);

export const LABEL_PERAN = Object.freeze({
  superuser: 'Superuser',
  admin: 'Admin',
  pemantau: 'Pemantau',
});

// Lencana dan keterangan peran (Profil saya; kelak juga Akun Admin)
export const WARNA_PERAN = Object.freeze({
  superuser: 'gelap',
  admin: 'kuning',
  pemantau: 'abu',
});

export const KETERANGAN_PERAN = Object.freeze({
  superuser: 'Semua fitur, termasuk Akun Admin dan Log Aktivitas.',
  admin: 'Kelola data, moderasi, pembaruan, dan ekspor.',
  pemantau: 'Melihat analisis dan mengekspor laporan.',
});

const SEMUA = PERAN;
const KELOLA = ['superuser', 'admin'];
const SUPERUSER = ['superuser'];

export const MENU_ADMIN = Object.freeze([
  {
    judul: null,
    item: [
      {
        kunci: 'ringkasan',
        label: 'Ringkasan',
        ke: '/dashboard-admin',
        ikon: 'ringkasan',
        peran: SEMUA,
        filter: true,
      },
    ],
  },
  {
    judul: 'Analisis',
    item: [
      {
        kunci: 'wilayah',
        label: 'Peta Wilayah',
        ke: '/dashboard-admin/wilayah',
        ikon: 'peta',
        peran: SEMUA,
        filter: true,
      },
      {
        kunci: 'aspek',
        label: 'Per Aspek',
        ke: '/dashboard-admin/aspek/pelayanan_petugas_staf',
        awalan: '/dashboard-admin/aspek',
        ikon: 'aspek',
        peran: SEMUA,
        filter: true,
      },
      {
        kunci: 'kantor-pos',
        label: 'Per Kantor Pos',
        ke: '/dashboard-admin/kantor-pos',
        ikon: 'kantor',
        peran: SEMUA,
        filter: true,
      },
      {
        kunci: 'ulasan',
        label: 'Jelajah Ulasan',
        ke: '/dashboard-admin/ulasan',
        ikon: 'ulasan',
        peran: SEMUA,
        filter: true,
      },
    ],
  },
  {
    judul: 'Data',
    item: [
      {
        kunci: 'pembaruan',
        label: 'Pembaruan Data',
        ke: '/dashboard-admin/pembaruan',
        ikon: 'data',
        peran: SEMUA,
      },
      {
        kunci: 'data-kantor-pos',
        label: 'Kantor Pos & Target',
        ke: '/dashboard-admin/data-kantor-pos',
        ikon: 'target',
        peran: KELOLA,
      },
    ],
  },
  {
    judul: 'Moderasi',
    item: [
      {
        kunci: 'moderasi',
        label: 'Moderasi',
        ke: '/dashboard-admin/moderasi',
        ikon: 'moderasi',
        peran: KELOLA,
        badge: 'antrean',
      },
    ],
  },
  {
    judul: 'Pengaturan',
    item: [
      {
        kunci: 'akun',
        label: 'Akun Admin',
        ke: '/dashboard-admin/akun',
        ikon: 'akun',
        peran: SUPERUSER,
      },
      {
        kunci: 'log',
        label: 'Log Aktivitas',
        ke: '/dashboard-admin/log',
        ikon: 'log',
        peran: SUPERUSER,
      },
    ],
  },
]);

export const menuUntukPeran = (peran) =>
  MENU_ADMIN.map((g) => ({ ...g, item: g.item.filter((i) => i.peran.includes(peran)) })).filter(
    (g) => g.item.length > 0,
  );

export const menuAktif = (item, pathname) => {
  if (item.kunci === 'ringkasan') return pathname === item.ke || pathname === `${item.ke}/`;
  const awalan = item.awalan ?? item.ke;
  return pathname === awalan || pathname.startsWith(`${awalan}/`);
};

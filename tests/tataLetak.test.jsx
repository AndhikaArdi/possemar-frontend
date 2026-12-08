import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import queryClient from '@apis/queryClient';
import Footer from '@layouts/components/Footer';
import Navbar from '@layouts/components/Navbar';
import ruteUser from '@routes/ruteUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

const PENGGUNA = {
  id: 7,
  nama_tampilan: 'Budi Santoso',
  jumlah_ulasan: 4,
  foto: { jenis: 'inisial', url: null, inisial: 'BS' },
};
const TAMU = { status: 'tamu', pengguna: null, jumlahPesanBelumDibaca: 0 };
const LOGIN = { status: 'login', pengguna: PENGGUNA, jumlahPesanBelumDibaca: 1 };

const jamLalu = (jam) => new Date(Date.now() - jam * 60 * 60 * 1000).toISOString();
const notif = (id, isi, tautan, dibaca, jam) => ({
  id,
  jenis: tautan === '/profil/pesan' ? 'balasan_laporan' : 'ulasan_disembunyikan',
  isi,
  tautan,
  dibaca_pada: dibaca ? jamLalu(jam - 1) : null,
  dibuat_pada: jamLalu(jam),
});
const NOTIFIKASI = [
  notif(105, 'Tim PosSemar membalas laporan Anda tentang Saran fitur.', '/profil/pesan', false, 2),
  notif(
    104,
    'Ulasan Anda untuk Kantor Pos F disembunyikan oleh admin.',
    '/profil/ulasan',
    false,
    26,
  ),
  notif(
    103,
    'Tim PosSemar membalas laporan Anda tentang Ulasan bermasalah.',
    '/profil/pesan',
    true,
    300,
  ),
  notif(102, 'Ulasan Anda untuk Kantor Pos C tampil kembali.', '/profil/ulasan', true, 500),
  notif(
    101,
    'Tim PosSemar membalas laporan Anda tentang Masalah akun.',
    '/profil/pesan',
    true,
    650,
  ),
];

const NavbarLogin = ({ onKeluar = () => {} }) => {
  const [daftar, setDaftar] = useState(NOTIFIKASI);
  const tandai = (id) =>
    setDaftar((d) =>
      d.map((n) => (id === undefined || n.id === id ? { ...n, dibaca_pada: jamLalu(0) } : n)),
    );
  return (
    <Navbar
      sesi={LOGIN}
      notifikasi={daftar}
      jumlahNotifBelumDibaca={daftar.filter((n) => !n.dibaca_pada).length}
      onTandaiDibaca={(id) => tandai(id)}
      onTandaiSemua={() => tandai(undefined)}
      onKeluar={onKeluar}
    />
  );
};

const denganRouter = (isi, alamat = '/') =>
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[alamat]}>{isi}</MemoryRouter>
    </QueryClientProvider>,
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Navbar: tiga keadaan', () => {
  it('1. tamu di Beranda selama Hero terlihat: tanpa kolom cari', () => {
    denganRouter(<Navbar sesi={TAMU} tampilCari={false} />);
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(within(nav).queryByRole('search')).not.toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: "Let's Review" })).toHaveAttribute(
      'href',
      '/lets-review',
    );
    expect(within(nav).getByRole('link', { name: 'Peta Wilayah' })).toHaveAttribute(
      'href',
      '/?bagian=peta-wilayah',
    );
    expect(within(nav).getByRole('link', { name: 'Masuk' })).toHaveAttribute('href', '/masuk');
    expect(screen.queryByRole('button', { name: /Notifikasi/ })).not.toBeInTheDocument();
  });

  it('2. tamu di halaman lain: kolom cari tampil, Masuk menyimpan halaman asal', () => {
    denganRouter(<Navbar sesi={TAMU} />, '/kantor-pos/12');
    expect(screen.getByRole('search')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Masuk' })).toHaveAttribute(
      'href',
      '/masuk?kembali=%2Fkantor-pos%2F12',
    );
  });

  it('3. login: Favorit, lonceng dengan jumlah belum dibaca, foto + nama; tanpa Masuk', () => {
    denganRouter(<NavbarLogin />);
    expect(screen.getByRole('link', { name: 'Favorit' })).toHaveAttribute(
      'href',
      '/profil/favorit',
    );
    expect(screen.getByRole('button', { name: 'Notifikasi, 2 belum dibaca' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Menu akun Budi Santoso/ })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Masuk' })).not.toBeInTheDocument();
  });

  it('status login belum diketahui: kerangka, bukan tombol Masuk', () => {
    denganRouter(<Navbar sesi={{ status: 'memuat', pengguna: null }} />);
    expect(screen.getByText('Memuat status masuk')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Masuk' })).not.toBeInTheDocument();
  });

  it('penanda halaman aktif memakai aria-current="page"', () => {
    denganRouter(<Navbar sesi={TAMU} />, '/lets-review');
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(within(nav).getByRole('link', { name: "Let's Review" })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Peta Wilayah' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('nama lebih dari 16 karakter dipotong, nama lengkap di title', () => {
    const panjang = { ...PENGGUNA, nama_tampilan: 'Raden Ayu Kusumawardhani' };
    denganRouter(<Navbar sesi={{ ...LOGIN, pengguna: panjang }} />);
    const tombol = screen.getByRole('button', { name: /Menu akun/ });
    expect(tombol).toHaveTextContent('Raden Ayu Kusuma…');
    expect(tombol).toHaveAttribute('title', 'Raden Ayu Kusumawardhani');
  });
});

describe('MenuAkun: keyboard (pola menu button)', () => {
  it('Panah bawah membuka dan fokus ke item pertama; panah berputar; Esc mengembalikan fokus', async () => {
    const user = userEvent.setup();
    denganRouter(<NavbarLogin />);
    const tombol = screen.getByRole('button', { name: /Menu akun/ });
    tombol.focus();
    await user.keyboard('{ArrowDown}');
    const menu = screen.getByRole('menu', { name: 'Menu akun' });
    expect(tombol).toHaveAttribute('aria-expanded', 'true');
    expect(within(menu).getByRole('menuitem', { name: 'Profil' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(within(menu).getByRole('menuitem', { name: 'Favorit' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(within(menu).getByRole('menuitem', { name: 'Keluar' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(within(menu).getByRole('menuitem', { name: 'Profil' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(tombol).toHaveFocus();
  });

  it('Panah atas membuka dengan fokus di item terakhir; Enter juga membuka', async () => {
    const user = userEvent.setup();
    denganRouter(<NavbarLogin />);
    const tombol = screen.getByRole('button', { name: /Menu akun/ });
    tombol.focus();
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'Keluar' })).toHaveFocus();
    await user.keyboard('{Escape}');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('menuitem', { name: 'Profil' })).toHaveFocus();
  });

  it('isi menu: Profil, Favorit, Pesan diterima dengan badge, Keluar memanggil onKeluar', async () => {
    const user = userEvent.setup();
    const onKeluar = vi.fn();
    denganRouter(<NavbarLogin onKeluar={onKeluar} />);
    await user.click(screen.getByRole('button', { name: /Menu akun/ }));
    const item = screen.getAllByRole('menuitem');
    expect(item.map((i) => i.textContent)).toEqual([
      'Profil',
      'Favorit',
      'Pesan diterima1 pesan belum dibaca',
      'Keluar',
    ]);
    expect(item[2]).toHaveAttribute('href', '/profil/pesan');
    await user.click(screen.getByRole('menuitem', { name: 'Keluar' }));
    expect(onKeluar).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('klik di luar menutup menu', async () => {
    const user = userEvent.setup();
    denganRouter(
      <>
        <NavbarLogin />
        <p>di luar</p>
      </>,
    );
    await user.click(screen.getByRole('button', { name: /Menu akun/ }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
    await user.click(screen.getByText('di luar'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

describe('Lonceng dan panel notifikasi', () => {
  it('desktop: panel 5 notifikasi, Tandai semua dibaca, Esc menutup', async () => {
    const user = userEvent.setup();
    denganRouter(<NavbarLogin />);
    const lonceng = screen.getByRole('button', { name: 'Notifikasi, 2 belum dibaca' });
    await user.click(lonceng);
    const panel = screen.getByRole('dialog', { name: 'Notifikasi' });
    expect(panel).not.toHaveAttribute('aria-modal');
    expect(within(panel).getAllByRole('listitem')).toHaveLength(5);
    expect(within(panel).getAllByText('Belum dibaca:')).toHaveLength(2);
    expect(within(panel).getByRole('link', { name: 'Lihat semua notifikasi' })).toHaveAttribute(
      'href',
      '/profil/notifikasi',
    );
    await user.click(within(panel).getByRole('button', { name: 'Tandai semua dibaca' }));
    expect(screen.getByRole('button', { name: 'Notifikasi' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Notifikasi' })).toHaveFocus();
  });

  it('klik satu notifikasi: ditandai dibaca dan panel tertutup', async () => {
    const user = userEvent.setup();
    denganRouter(<NavbarLogin />);
    await user.click(screen.getByRole('button', { name: /Notifikasi/ }));
    await user.click(screen.getByRole('link', { name: /Saran fitur/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Notifikasi, 1 belum dibaca' })).toBeInTheDocument();
  });

  it('ponsel (< 1024 px): panel layar penuh berupa dialog modal', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const user = userEvent.setup();
    denganRouter(<NavbarLogin />);
    await user.click(screen.getByRole('button', { name: /Notifikasi/ }));
    const panel = screen.getByRole('dialog', { name: 'Notifikasi' });
    expect(panel).toHaveAttribute('aria-modal', 'true');
    expect(within(panel).getAllByRole('listitem')).toHaveLength(5);
  });
});

describe('Navbar ponsel: menu garis tiga', () => {
  it('tamu: Let’s Review, Peta Wilayah, Masuk', async () => {
    const user = userEvent.setup();
    denganRouter(<Navbar sesi={TAMU} />);
    await user.click(screen.getByRole('button', { name: 'Buka menu' }));
    const panel = screen.getByRole('dialog', { name: 'Menu' });
    expect(
      within(panel)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual(["Let's Review", 'Peta Wilayah', 'Masuk']);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('login: + Favorit, Pesan diterima (badge), Profil, Keluar', async () => {
    const user = userEvent.setup();
    const onKeluar = vi.fn();
    denganRouter(<NavbarLogin onKeluar={onKeluar} />);
    await user.click(screen.getByRole('button', { name: 'Buka menu' }));
    const panel = screen.getByRole('dialog', { name: 'Menu' });
    expect(
      within(panel)
        .getAllByRole('link')
        .map((a) => a.textContent),
    ).toEqual([
      "Let's Review",
      'Peta Wilayah',
      'Favorit',
      'Pesan diterima1 pesan belum dibaca',
      'Profil',
    ]);
    await user.click(within(panel).getByRole('button', { name: 'Keluar' }));
    expect(onKeluar).toHaveBeenCalledOnce();
  });

  it('ikon cari membuka kolom cari layar penuh dengan fokus di isian', async () => {
    const user = userEvent.setup();
    denganRouter(<Navbar sesi={TAMU} />, '/kantor-pos/1');
    await user.click(screen.getByRole('button', { name: 'Cari kantor pos' }));
    const panel = screen.getByRole('dialog', { name: 'Cari kantor pos' });
    expect(within(panel).getByRole('combobox', { name: 'Cari kantor pos' })).toHaveFocus();
    expect(within(panel).getByRole('button', { name: 'Buka filter' })).toBeInTheDocument();
  });
});

describe('Footer', () => {
  it('tautan statis menuju rute 404, media sosial ke /kanal/*, tahun otomatis', () => {
    denganRouter(<Footer />);
    const nav = screen.getByRole('navigation', { name: 'Tautan footer' });
    expect(within(nav).getByRole('link', { name: 'Tentang kami' })).toHaveAttribute(
      'href',
      '/tentang',
    );
    expect(within(nav).getByRole('link', { name: 'Hubungi Kami' })).toHaveAttribute(
      'href',
      '/hubungi-kami',
    );
    expect(within(nav).getByRole('link', { name: 'Instagram PosSemar' })).toHaveAttribute(
      'href',
      '/kanal/instagram',
    );
    expect(within(nav).getAllByRole('link', { name: /PosSemar$/ })).toHaveLength(5);
    expect(
      screen.getByText(new RegExp(`© ${new Date().getFullYear()} PosSemar`)),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Data diperbarui/)).not.toBeInTheDocument();
  });

  it('"Data diperbarui" tampil bila tanggal tersedia', () => {
    denganRouter(<Footer diperbaruiPada="2026-11-28T03:00:00Z" />);
    expect(screen.getByText('Data diperbarui 28 November 2026')).toBeInTheDocument();
  });
});

describe('LayoutUser dan LayoutProfil lewat router', () => {
  const tampilkan = (alamat) => tampilkanRute(ruteUser, alamat);

  it('Beranda: kolom cari tersembunyi selama Hero terlihat, muncul setelah terlewati', async () => {
    let lapor;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb) {
          // Pengamat pertama milik Hero; pengamat lain (Peta Wilayah) diabaikan
          lapor ??= cb;
        }
        observe() {}
        disconnect() {}
      },
    );
    tampilkan('/');
    await screen.findByRole('heading', { level: 1 });
    const navbar = screen.getByRole('navigation', { name: 'Navigasi utama' });
    expect(within(navbar).queryByRole('search')).not.toBeInTheDocument();
    act(() => lapor([{ isIntersecting: true }]));
    expect(within(navbar).queryByRole('search')).not.toBeInTheDocument();
    act(() => lapor([{ isIntersecting: false }]));
    expect(within(navbar).getByRole('search')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('halaman 404 memakai navbar dan footer biasa', async () => {
    tampilkan('/kanal/instagram');
    expect(await screen.findByText('404')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Navigasi utama' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('Profil: sidebar tanpa navbar/footer, menu aktif ditandai', async () => {
    await masukUserUji();
    tampilkan('/profil/ulasan');
    expect(await screen.findByRole('heading', { name: 'Ulasan saya' })).toBeInTheDocument();
    const menu = screen.getByRole('navigation', { name: 'Menu profil' });
    // Sidebar hanya di >= 1024 px; di bawahnya bilah dengan hamburger (bukan tab geser)
    expect(menu.closest('aside')).toHaveClass('hidden', 'lg:flex');
    expect(menu).not.toHaveClass('overflow-x-auto');
    const hamburger = screen.getByRole('button', { name: /^Menu profil/ });
    expect(hamburger).toHaveAttribute('aria-expanded', 'false');
    expect(hamburger.parentElement).toHaveClass('lg:hidden');
    expect(within(hamburger.parentElement).getByText('Ulasan saya')).toBeInTheDocument();
    expect(within(menu).getByRole('link', { name: 'Ulasan saya' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(menu).getByRole('link', { name: 'Profil' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Kembali ke Beranda' })).toHaveAttribute('href', '/');
    expect(screen.queryByRole('navigation', { name: 'Navigasi utama' })).not.toBeInTheDocument();
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
  });
});

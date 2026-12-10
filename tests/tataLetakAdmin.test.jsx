import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { bacaFilter, queryFilter } from '@hooks/useFilterUrl';
import ruteAdmin from '@routes/ruteAdmin';
import { masukAdminUji, tampilkanRute } from './bantuUji';

const tampilkan = async (alamat, peran = 'superuser') => {
  await masukAdminUji(peran);
  const router = tampilkanRute([ruteAdmin], alamat);
  await screen.findByRole('navigation', { name: 'Navigasi admin' });
  return router;
};

const menuTampil = () =>
  within(screen.getByRole('navigation', { name: 'Navigasi admin' }))
    .getAllByRole('link')
    .map((a) => a.dataset.kunci);

describe('Sidebar: menu per peran', () => {
  it('Superuser melihat semua menu termasuk Pengaturan', async () => {
    await tampilkan('/dashboard-admin', 'superuser');
    expect(menuTampil()).toEqual([
      'ringkasan',
      'wilayah',
      'aspek',
      'kantor-pos',
      'ulasan',
      'pembaruan',
      'data-kantor-pos',
      'moderasi',
      'akun',
      'log',
    ]);
    expect(screen.getByText('Pengaturan')).toBeInTheDocument();
  });

  it('Admin: tanpa Akun Admin dan Log Aktivitas (kelompok Pengaturan hilang)', async () => {
    await tampilkan('/dashboard-admin', 'admin');
    expect(menuTampil()).toEqual([
      'ringkasan',
      'wilayah',
      'aspek',
      'kantor-pos',
      'ulasan',
      'pembaruan',
      'data-kantor-pos',
      'moderasi',
    ]);
    expect(screen.queryByText('Pengaturan')).not.toBeInTheDocument();
  });

  it('Pemantau: analisis + Pembaruan Data saja, tanpa Kantor Pos & Target dan Moderasi', async () => {
    await tampilkan('/dashboard-admin', 'pemantau');
    expect(menuTampil()).toEqual([
      'ringkasan',
      'wilayah',
      'aspek',
      'kantor-pos',
      'ulasan',
      'pembaruan',
    ]);
    expect(screen.queryByText('Moderasi')).not.toBeInTheDocument();
    expect(screen.queryByText('Pengaturan')).not.toBeInTheDocument();
  });

  it('badge Moderasi menampilkan jumlah antrean (maks. "9+")', async () => {
    await tampilkan('/dashboard-admin', 'admin');
    const moderasi = screen.getByRole('link', { name: /Moderasi/ });
    expect(await within(moderasi).findByText('9+')).toBeInTheDocument();
  });

  it('menu aktif: Ringkasan hanya di /dashboard-admin, Per Kantor Pos juga di halaman detail', async () => {
    await tampilkan('/dashboard-admin/kantor-pos/5', 'superuser');
    const nav = screen.getByRole('navigation', { name: 'Navigasi admin' });
    expect(within(nav).getByRole('link', { name: 'Per Kantor Pos' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('link', { name: 'Ringkasan' })).not.toHaveAttribute(
      'aria-current',
    );
    expect(within(nav).getByRole('link', { name: 'Kantor Pos & Target' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('tata letak admin memasang data-sisi="admin" di <html>', async () => {
    await tampilkan('/dashboard-admin');
    expect(document.documentElement.dataset.sisi).toBe('admin');
  });
});

describe('FilterGlobal: Periode dan Sumber di URL', () => {
  it('nilai dibaca dari URL (sama seperti setelah refresh)', async () => {
    await tampilkan('/dashboard-admin?periode=90h&sumber=google');
    expect(await screen.findByRole('combobox', { name: 'Periode' })).toHaveValue('90h');
    expect(screen.getByRole('button', { name: 'Google' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Semua' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('nilai tak dikenal di URL memakai bawaan: 12 bulan, Semua', async () => {
    await tampilkan('/dashboard-admin?periode=1tahun&sumber=apa');
    expect(await screen.findByRole('combobox', { name: 'Periode' })).toHaveValue('12b');
    expect(screen.getByRole('button', { name: 'Semua' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('mengubah filter menulis URL; nilai bawaan dihapus dari URL', async () => {
    const user = userEvent.setup();
    const router = await tampilkan('/dashboard-admin');
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Periode' }), '30h');
    await user.click(screen.getByRole('button', { name: 'Web' }));
    expect(router.state.location.search).toBe('?periode=30h&sumber=web');
    // 6.6: teks sementara "Filter aktif: …" diganti isi Ringkasan; pilihan tetap terbaca dari URL
    expect(screen.getByRole('combobox', { name: 'Periode' })).toHaveValue('30h');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Periode' }), '12b');
    expect(router.state.location.search).toBe('?sumber=web');
  });

  it('filter ikut dibawa tautan sidebar dan bertahan setelah tombol Kembali', async () => {
    const user = userEvent.setup();
    const router = await tampilkan('/dashboard-admin', 'superuser');
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Periode' }), '90h');
    await user.click(screen.getByRole('button', { name: 'Google' }));

    const nav = screen.getByRole('navigation', { name: 'Navigasi admin' });
    await waitFor(() =>
      expect(within(nav).getByRole('link', { name: 'Peta Wilayah' })).toHaveAttribute(
        'href',
        '/dashboard-admin/wilayah?periode=90h&sumber=google',
      ),
    );

    expect(within(nav).getByRole('link', { name: 'Pembaruan Data' })).toHaveAttribute(
      'href',
      '/dashboard-admin/pembaruan',
    );

    await user.click(within(nav).getByRole('link', { name: 'Peta Wilayah' }));
    expect(await screen.findByRole('heading', { name: 'Peta Wilayah' })).toBeInTheDocument();
    await act(() => router.navigate(-1));
    expect(await screen.findByRole('combobox', { name: 'Periode' })).toHaveValue('90h');
    expect(screen.getByRole('button', { name: 'Google' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Kartu nama admin dan laci ponsel', () => {
  it('kartu nama membuka menu Profil saya / Keluar dengan keyboard; Keluar mengosongkan sesi', async () => {
    const user = userEvent.setup();
    await tampilkan('/dashboard-admin', 'admin');
    const kartu = screen.getByRole('button', { name: /Rina Contoh/ });
    expect(kartu).toHaveTextContent('Admin');
    kartu.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByText('rina@example.com')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Profil saya' })).toHaveFocus();
    expect(screen.getByRole('menuitem', { name: 'Profil saya' })).toHaveAttribute(
      'href',
      '/dashboard-admin/saya',
    );
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Keluar' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(kartu).toHaveFocus();

    await user.click(kartu);
    await user.click(screen.getByRole('menuitem', { name: 'Keluar' }));
    expect(
      await screen.findByRole('heading', { name: 'Masuk Dashboard Admin' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Rina Contoh/ })).not.toBeInTheDocument();
    expect(window.localStorage.getItem('possemar.token.admin')).toBeNull();
  });

  it('< 1024 px: tombol garis tiga membuka laci berisi menu, Esc menutup', async () => {
    const user = userEvent.setup();
    await tampilkan('/dashboard-admin', 'pemantau');
    await user.click(screen.getByRole('button', { name: 'Buka menu admin' }));
    const laci = screen.getByRole('dialog', { name: 'Menu admin' });
    const menu = within(laci).getByRole('navigation', { name: 'Navigasi admin' });
    expect(within(menu).getAllByRole('link')).toHaveLength(6);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('memilih menu di laci menutup laci', async () => {
    const user = userEvent.setup();
    await tampilkan('/dashboard-admin', 'superuser');
    await user.click(screen.getByRole('button', { name: 'Buka menu admin' }));
    const laci = screen.getByRole('dialog', { name: 'Menu admin' });
    await user.click(within(laci).getByRole('link', { name: 'Log Aktivitas' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Log Aktivitas' })).toBeInTheDocument();
  });
});

describe('helper filter URL', () => {
  it('bacaFilter: nilai sah dipakai, selain itu bawaan', () => {
    expect(bacaFilter(new URLSearchParams('periode=30h&sumber=web'))).toEqual({
      periode: '30h',
      sumber: 'web',
    });
    expect(bacaFilter(new URLSearchParams('periode=x'))).toEqual({
      periode: '12b',
      sumber: 'semua',
    });
  });

  it('queryFilter: hanya periode dan sumber yang bukan bawaan', () => {
    expect(queryFilter(new URLSearchParams('periode=90h&sumber=semua&kecamatan=3'))).toBe(
      '?periode=90h',
    );
    expect(queryFilter(new URLSearchParams(''))).toBe('');
  });
});

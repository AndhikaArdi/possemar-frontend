import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PanelNotifikasi from '@layouts/components/PanelNotifikasi';
import ruteUser from '@routes/ruteUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

beforeEach(() => {
  window.Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  delete window.Element.prototype.scrollIntoView;
  vi.restoreAllMocks();
});

describe('Lewati ke konten', () => {
  it('tombol pertama di halaman; fokus pindah ke isi tanpa mengubah alamat', async () => {
    const user = userEvent.setup();
    const router = tampilkanRute(ruteUser, '/hubungi-kami');
    await screen.findByRole('heading', { name: 'Hubungi Kami', level: 1 });

    document.activeElement?.blur();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Lewati ke konten' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(document.getElementById('konten')).toHaveFocus();
    expect(router.state.location).toMatchObject({ pathname: '/hubungi-kami', hash: '' });
  });

  it('juga ada di Profil', async () => {
    const user = userEvent.setup();
    await masukUserUji();
    tampilkanRute(ruteUser, '/profil/favorit');
    await screen.findByRole('heading', { name: 'Favorit', level: 1 });

    // Halaman Profil memfokus judulnya saat dibuka; mulai dari awal dokumen
    document.activeElement?.blur();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Lewati ke konten' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(document.getElementById('konten')).toHaveFocus();
  });
});

describe('Gulir saat pindah halaman', () => {
  it('halaman baru mulai dari atas; ?parameter, Kembali, dan #bagian tidak', async () => {
    const gulir = vi.spyOn(window, 'scrollTo');
    const router = tampilkanRute(ruteUser, '/hubungi-kami');
    await screen.findByRole('heading', { name: 'Hubungi Kami', level: 1 });
    expect(gulir).not.toHaveBeenCalled();

    await act(() => router.navigate('/lets-review'));
    await screen.findByRole('heading', { name: "Let's Review", level: 1 });
    expect(gulir).toHaveBeenCalledWith(0, 0);
    gulir.mockClear();

    await act(() => router.navigate('/lets-review?tab=dekat', { replace: true }));
    expect(gulir).not.toHaveBeenCalled();

    await act(() => router.navigate(-1));
    await screen.findByRole('heading', { name: 'Hubungi Kami', level: 1 });
    expect(gulir).not.toHaveBeenCalled();

    await act(() => router.navigate('/masuk'));
    await screen.findByRole('heading', { name: 'Masuk ke PosSemar' });
    expect(gulir).toHaveBeenCalledWith(0, 0);
    gulir.mockClear();

    await act(() => router.navigate('/hubungi-kami#topik-populer'));
    await screen.findByRole('heading', { name: 'Popular Topics' });
    expect(gulir).not.toHaveBeenCalled();
    expect(window.Element.prototype.scrollIntoView).toHaveBeenCalled();
  });
});

describe('Panel notifikasi: keadaan', () => {
  const tampilkan = (props) =>
    render(
      <MemoryRouter>
        <PanelNotifikasi
          notifikasi={[]}
          jumlahBelumDibaca={0}
          onPilih={() => {}}
          onTandaiSemua={() => {}}
          onTutup={() => {}}
          {...props}
        />
      </MemoryRouter>,
    );

  it('memuat: kerangka, bukan "Belum ada notifikasi."', () => {
    tampilkan({ keadaan: 'memuat' });
    expect(screen.getByRole('status')).toHaveTextContent('Memuat notifikasi');
    expect(screen.queryByText('Belum ada notifikasi.')).not.toBeInTheDocument();
  });

  it('galat: pesan + Coba lagi', async () => {
    const user = userEvent.setup();
    const muatUlang = vi.fn();
    tampilkan({ keadaan: 'galat', onMuatUlang: muatUlang });
    expect(screen.getByRole('alert')).toHaveTextContent('Notifikasi gagal dimuat.');
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }));
    expect(muatUlang).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Belum ada notifikasi.')).not.toBeInTheDocument();
  });

  it('siap tanpa data: "Belum ada notifikasi."', () => {
    tampilkan({});
    expect(screen.getByText('Belum ada notifikasi.')).toBeInTheDocument();
  });
});

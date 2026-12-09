import { act, render, screen } from '@testing-library/react';
import { Toaster, toast } from 'react-hot-toast';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as apiSaya from '@apis/saya';
import { GalatApi } from '@apis/galat';
import { tanganiGalatMutasi } from '@apis/queryClient';
import { beritahu, konfirmasi, pesanGalat } from '@helpers/notifikasi';
import ruteUser from '@routes/ruteUser';
import { masukUserUji, tampilkanRute } from './bantuUji';

const fire = vi.fn();
vi.mock('sweetalert2', () => ({ default: { fire: (...a) => fire(...a) } }));

afterEach(() => {
  act(() => toast.remove());
  fire.mockReset();
});

describe('toast', () => {
  // jsdom tidak punya matchMedia (dipakai Toaster untuk prefers-reduced-motion)
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('berhasil, info, dan galat tampil; pesan sama tidak bertumpuk', async () => {
    render(<Toaster />);
    act(() => {
      beritahu.berhasil('Disalin');
      beritahu.berhasil('Disalin');
      beritahu.galat(new GalatApi({ kode: 'JARINGAN_GAGAL', pesan: 'Periksa koneksi internet.' }));
    });
    expect(await screen.findAllByText('Disalin')).toHaveLength(1);
    expect(screen.getByText('Periksa koneksi internet.')).toBeInTheDocument();
  });

  it('pesan galat: teks, GalatApi, atau pesan cadangan', () => {
    expect(pesanGalat('Gagal')).toBe('Gagal');
    expect(pesanGalat({ pesan: 'Dari server' })).toBe('Dari server');
    expect(pesanGalat(new Error())).toBe('Terjadi kesalahan. Coba lagi.');
  });

  it('galat mutation menjadi toast, kecuali galat di tempat dan sesi berakhir', () => {
    const spy = vi.spyOn(beritahu, 'galat');
    const galat = (kode) => new GalatApi({ kode, pesan: kode });
    tanganiGalatMutasi(galat('KONFLIK'), {}, undefined, { meta: {} });
    tanganiGalatMutasi(galat('VALIDASI_GAGAL'), {}, undefined, { meta: { galatDiTempat: true } });
    tanganiGalatMutasi(galat('SESI_BERAKHIR'), {}, undefined, { meta: {} });
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });
});

describe('konfirmasi (sweetalert2)', () => {
  it('true bila tombol ya ditekan, dengan teks Indonesia dan tombol bertema', async () => {
    fire.mockResolvedValue({ isConfirmed: true });
    const ya = await konfirmasi({ judul: 'Hapus ulasan ini?', ya: 'Hapus', bahaya: true });
    expect(ya).toBe(true);
    const opsi = fire.mock.calls[0][0];
    expect(opsi).toMatchObject({
      title: 'Hapus ulasan ini?',
      confirmButtonText: 'Hapus',
      cancelButtonText: 'Batal',
      focusCancel: true,
      buttonsStyling: false,
    });
    expect(opsi.customClass.confirmButton).toContain('bg-peringatan-teks');
  });

  it('false bila dibatalkan atau ditutup', async () => {
    fire.mockResolvedValue({ isConfirmed: false, isDismissed: true });
    expect(await konfirmasi({ judul: 'Lanjut?' })).toBe(false);
  });
});

describe('sesi berakhir saat halaman terbuka', () => {
  it('di Profil: diarahkan ke Masuk dengan ?kembali', { timeout: 15_000 }, async () => {
    await masukUserUji();
    const router = tampilkanRute(ruteUser, '/profil/favorit');
    await screen.findByRole('heading', { name: 'Favorit' });
    window.localStorage.setItem('possemar.token.user', 'contoh-user-7-v99');
    await act(() => apiSaya.favorit().catch(() => null));
    expect(await screen.findByRole('heading', { name: 'Masuk ke PosSemar' })).toBeInTheDocument();
    expect(`${router.state.location.pathname}${router.state.location.search}`).toBe(
      '/masuk?kembali=%2Fprofil%2Ffavorit',
    );
  });
});

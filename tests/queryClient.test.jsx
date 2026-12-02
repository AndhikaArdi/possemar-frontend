import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import KeadaanMuat from '@components/KeadaanMuat';
import { GalatApi } from '@apis/galat';
import { bersihkan, kunciQuery } from '@apis/kunciQuery';
import {
  bolehCobaUlang,
  buatQueryClient,
  JEDA_PESAN_DISIAPKAN_MS,
  jedaCobaUlang,
  JUMLAH_COBA_ULANG,
  SEGAR_BAWAAN_MS,
} from '@apis/queryClient';
import { useMutasiIdempoten } from '@hooks/data/bantu';
import { tentukanKeadaan, useKeadaanMuat } from '@hooks/useKeadaanMuat';
import { jedaPantau } from '@hooks/usePekerjaanAktif';

const PESAN_DISIAPKAN = 'Server sedang disiapkan, mohon tunggu';
const galat = (kode) => new GalatApi({ kode, pesan: `Pesan ${kode}` });

let client;

const Pembungkus = ({ children }) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);

// Satu bagian halaman: data dari useQuery, keadaan lewat useKeadaanMuat + KeadaanMuat
const Bagian = ({ queryFn }) => {
  const query = useQuery({ queryKey: ['uji'], queryFn });
  const keadaan = useKeadaanMuat(query);
  if (keadaan === 'siap') return <p>Data: {query.data}</p>;
  return <KeadaanMuat jenis={keadaan} onCobaLagi={() => query.refetch()} />;
};

const tampilkan = (queryFn) =>
  render(
    <Pembungkus>
      <Bagian queryFn={queryFn} />
    </Pembungkus>,
  );

// Majukan jam palsu sekian milidetik, termasuk menjalankan janji (promise) yang selesai
const maju = (ms) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });

beforeEach(() => {
  client = buatQueryClient();
});

afterEach(() => {
  cleanup();
  client.clear();
  vi.useRealTimers();
});

describe('pesan "server sedang disiapkan" dan coba ulang (TLU 6)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('pesan muncul tepat setelah 4 detik menunggu', async () => {
    const queryFn = vi.fn(() => new Promise(() => {}));
    tampilkan(queryFn);

    await maju(0);
    expect(screen.getByText('Memuat…')).toBeInTheDocument();

    await maju(JEDA_PESAN_DISIAPKAN_MS - 1);
    expect(screen.queryByText(PESAN_DISIAPKAN)).not.toBeInTheDocument();
    expect(screen.getByText('Memuat…')).toBeInTheDocument();

    await maju(1);
    expect(screen.getByText(PESAN_DISIAPKAN)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it('mencoba ulang 2 kali (pesan tetap tampil), lalu galat tampil', async () => {
    // Tiap percobaan gagal setelah 2 detik; jeda coba ulang 1 lalu 2 detik
    const queryFn = vi.fn(
      () =>
        new Promise((_, tolak) => {
          setTimeout(() => tolak(galat('JARINGAN_GAGAL')), 2000);
        }),
    );
    tampilkan(queryFn);

    await maju(2000); // t=2 s: percobaan 1 gagal
    expect(queryFn).toHaveBeenCalledTimes(1);
    await maju(1000); // t=3 s: coba ulang ke-1
    expect(queryFn).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await maju(1000); // t=4 s
    expect(screen.getByText(PESAN_DISIAPKAN)).toBeInTheDocument();

    await maju(3000); // t=5 s gagal lagi, t=7 s: coba ulang ke-2
    expect(queryFn).toHaveBeenCalledTimes(3);
    expect(screen.getByText(PESAN_DISIAPKAN)).toBeInTheDocument();

    await maju(2010); // t=9 s: percobaan terakhir gagal
    expect(screen.getByRole('alert')).toHaveTextContent('Data belum bisa dimuat');
    expect(screen.getByRole('button', { name: 'Coba lagi' })).toBeInTheDocument();
    expect(screen.queryByText(PESAN_DISIAPKAN)).not.toBeInTheDocument();

    await maju(60_000);
    expect(queryFn).toHaveBeenCalledTimes(1 + JUMLAH_COBA_ULANG);
  });

  it('galat 4xx tidak dicoba ulang', async () => {
    const queryFn = vi.fn(() => Promise.reject(galat('TIDAK_DITEMUKAN')));
    tampilkan(queryFn);

    await maju(10);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    await maju(60_000);
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it('"Coba lagi" memuat ulang dan hitungan 4 detik dimulai dari nol', async () => {
    const queryFn = vi.fn(() => Promise.reject(galat('TIDAK_DITEMUKAN')));
    tampilkan(queryFn);
    await maju(10);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    queryFn.mockImplementation(() => new Promise(() => {}));
    fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' }));
    await maju(0);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Memuat…')).toBeInTheDocument();

    await maju(JEDA_PESAN_DISIAPKAN_MS - 1);
    expect(screen.queryByText(PESAN_DISIAPKAN)).not.toBeInTheDocument();
    await maju(1);
    expect(screen.getByText(PESAN_DISIAPKAN)).toBeInTheDocument();
    expect(queryFn).toHaveBeenCalledTimes(2);
  });

  it('data yang datang sebelum 4 detik langsung tampil tanpa pesan', async () => {
    const queryFn = vi.fn(
      () =>
        new Promise((selesai) => {
          setTimeout(() => selesai('halo'), 1000);
        }),
    );
    tampilkan(queryFn);

    await maju(1010);
    expect(screen.getByText('Data: halo')).toBeInTheDocument();
    await maju(10_000);
    expect(screen.queryByText(PESAN_DISIAPKAN)).not.toBeInTheDocument();
  });
});

describe('aturan coba ulang dan bawaan QueryClient', () => {
  it.each([
    [0, 'JARINGAN_GAGAL', true],
    [1, 'WAKTU_HABIS', true],
    [0, 'RESPON_TIDAK_DIKENAL', true],
    [0, 'GALAT_SERVER', true],
    [0, 'LAYANAN_LUAR_GAGAL', true],
    [2, 'JARINGAN_GAGAL', false],
    [0, 'TIDAK_DITEMUKAN', false],
    [0, 'VALIDASI_GAGAL', false],
    [0, 'TERLALU_SERING', false],
    [0, 'KUOTA_FOTO_PENUH', false],
    [0, 'SESI_BERAKHIR', false],
  ])('gagal ke-%s dengan %s → coba ulang: %s', (jumlahGagal, kode, harapan) => {
    expect(bolehCobaUlang(jumlahGagal, galat(kode))).toBe(harapan);
  });

  it('galat bukan GalatApi (kesalahan kode) tidak dicoba ulang', () => {
    expect(bolehCobaUlang(0, new TypeError('x is undefined'))).toBe(false);
  });

  it('jeda coba ulang 1 detik lalu 2 detik', () => {
    expect([jedaCobaUlang(0), jedaCobaUlang(1)]).toEqual([1000, 2000]);
  });

  it('bawaan: query coba ulang dengan aturan di atas, mutation tidak pernah', () => {
    const bawaan = buatQueryClient().getDefaultOptions();
    expect(bawaan.queries.retry).toBe(bolehCobaUlang);
    expect(bawaan.queries.staleTime).toBe(SEGAR_BAWAAN_MS);
    expect(bawaan.mutations.retry).toBe(false);
  });
});

describe('kunci query', () => {
  it('parameter kosong dibuang agar cache sama', () => {
    expect(bersihkan({ q: '', batas: 5, sebelum: undefined, x: null })).toEqual({ batas: 5 });
    expect(kunciQuery.publik.ulasanKantor(12, { q: '' })).toEqual(
      kunciQuery.publik.ulasanKantor('12'),
    );
  });

  it('kunci detail menjadi awalan kunci turunannya (untuk penyegaran)', () => {
    const awalan = kunciQuery.publik.kantor(12);
    const turunan = kunciQuery.publik.ulasanKantor(12, { batas: 10 });
    expect(turunan.slice(0, awalan.length)).toEqual(awalan);
    const pekerjaan = kunciQuery.admin.pekerjaan.detail(201);
    expect(kunciQuery.admin.pekerjaan.tempat(201).slice(0, 3)).toEqual(pekerjaan);
  });
});

describe('keadaan muat dan jeda pantau', () => {
  it.each([
    [{ data: undefined, status: 'pending', menunggu: true, lambat: false }, 'memuat'],
    [{ data: undefined, status: 'pending', menunggu: true, lambat: true }, 'disiapkan'],
    [{ data: undefined, status: 'error', menunggu: true, lambat: false }, 'memuat'],
    [{ data: undefined, status: 'error', menunggu: false, lambat: true }, 'galat'],
    [{ data: undefined, status: 'pending', menunggu: false, lambat: false }, 'memuat'],
    [{ data: [1], status: 'error', menunggu: false, lambat: false }, 'siap'],
    [{ data: [], status: 'success', menunggu: false, lambat: false }, 'kosong'],
  ])('%o → %s', (masukan, harapan) => {
    expect(tentukanKeadaan({ ...masukan, kosong: (d) => d.length === 0 })).toBe(harapan);
  });

  it('pekerjaan aktif: 15 detik biasa, 5 detik di halaman cepat saat ada pekerjaan', () => {
    expect(jedaPantau(false, true)).toBe(15_000);
    expect(jedaPantau(true, false)).toBe(15_000);
    expect(jedaPantau(true, true)).toBe(5_000);
  });
});

describe('Idempotency-Key pada mutation bertanda IK', () => {
  const pasang = (kirim) => renderHook(() => useMutasiIdempoten(kirim), { wrapper: Pembungkus });

  it('kunci sama saat diulang setelah jaringan gagal; kunci baru setelah berhasil', async () => {
    const kunci = [];
    const kirim = vi.fn((_v, k) => {
      kunci.push(k);
      return kunci.length === 1
        ? Promise.reject(galat('JARINGAN_GAGAL'))
        : Promise.resolve({ data: {} });
    });
    const { result } = pasang(kirim);

    await act(() => result.current.mutateAsync({}).catch(() => {}));
    await act(() => result.current.mutateAsync({}));
    await act(() => result.current.mutateAsync({}));

    expect(kunci[0]).toBeTruthy();
    expect(kunci[1]).toBe(kunci[0]);
    expect(kunci[2]).not.toBe(kunci[1]);
  });

  it('galat yang pasti (409) memakai kunci baru pada percobaan berikutnya', async () => {
    const kunci = [];
    const kirim = vi.fn((_v, k) => {
      kunci.push(k);
      return Promise.reject(galat('PEKERJAAN_BERJALAN'));
    });
    const { result } = pasang(kirim);

    await act(() => result.current.mutateAsync({}).catch(() => {}));
    await act(() => result.current.mutateAsync({}).catch(() => {}));

    expect(kunci[1]).not.toBe(kunci[0]);
  });
});

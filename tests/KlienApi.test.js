import { AxiosError, CanceledError } from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BATAS_WAKTU_MS, bentukBaseUrl, buatKlien, sisiDariUrl } from '@apis/client';
import { apakahGalatApi, GalatApi, KODE_GALAT_SERVER } from '@apis/galat';
import { bacaToken, saatSesiBerakhir, simpanToken } from '@apis/token';

const buatPalsu = (jawab) => {
  const diterima = [];
  const adapter = async (config) => {
    diterima.push(config);
    const hasil = await jawab(config);
    if (hasil instanceof Error) throw hasil;
    const respons = { data: hasil.data, status: hasil.status, statusText: '', headers: {}, config };
    if (hasil.status >= 400) {
      const kode = hasil.status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST;
      throw new AxiosError(`Status ${hasil.status}`, kode, config, null, respons);
    }
    return respons;
  };
  return { klien: buatKlien({ baseURL: '/api/v1', adapter }), diterima };
};

const galatDari = (status, kode, lain = {}) => ({
  status,
  data: { galat: { kode, pesan: `Pesan ${kode}`, ...lain } },
});

const tangkap = async (janji) => {
  try {
    await janji;
  } catch (galat) {
    return galat;
  }
  throw new Error('Permintaan seharusnya gagal');
};

const otorisasi = (config) => config.headers.get('Authorization') ?? null;

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('pengaturan klien', () => {
  it('batas waktu 75 detik (TLU 6)', () => {
    expect(BATAS_WAKTU_MS).toBe(75000);
    expect(buatKlien().defaults.timeout).toBe(75000);
  });

  it.each([
    ['https://possemar.onrender.com', 'https://possemar.onrender.com/api/v1'],
    ['https://possemar.onrender.com/', 'https://possemar.onrender.com/api/v1'],
    ['', '/api/v1'],
    [undefined, '/api/v1'],
  ])('baseURL dari "%s" menjadi %s', (alamat, hasil) => {
    expect(bentukBaseUrl(alamat)).toBe(hasil);
  });

  it.each([
    ['/admin/masuk', 'admin'],
    ['/admin', 'admin'],
    ['/admin/kantor-pos?filter=x', 'admin'],
    ['/kantor-pos/12', 'user'],
    ['/administrasi', 'user'],
    ['/saya/favorit', 'user'],
  ])('%s memakai token %s', (url, sisi) => {
    expect(sisiDariUrl(url)).toBe(sisi);
  });

  it('daftar kode galat server berisi 21 kode unik (kontrak_api.md 2.3)', () => {
    expect(KODE_GALAT_SERVER).toHaveLength(21);
    expect(new Set(KODE_GALAT_SERVER).size).toBe(21);
  });
});

describe('token user dan admin terpisah', () => {
  it('token user tidak pernah dikirim ke /admin/...', async () => {
    simpanToken('user', 'token-user');
    const { klien, diterima } = buatPalsu(() => ({ status: 200, data: { data: null } }));
    await klien.get('/admin/ringkasan');
    await klien.get('/kantor-pos');
    expect(otorisasi(diterima[0])).toBeNull();
    expect(otorisasi(diterima[1])).toBe('Bearer token-user');
  });

  it('token admin hanya dikirim ke /admin/...', async () => {
    simpanToken('user', 'token-user');
    simpanToken('admin', 'token-admin');
    const { klien, diterima } = buatPalsu(() => ({ status: 200, data: { data: null } }));
    await klien.get('/admin/ringkasan');
    await klien.get('/saya/favorit');
    expect(otorisasi(diterima[0])).toBe('Bearer token-admin');
    expect(otorisasi(diterima[1])).toBe('Bearer token-user');
  });

  it('localStorage yang menolak dibaca dianggap tanpa token', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('diblokir');
    });
    expect(bacaToken('user')).toBeNull();
  });
});

describe('badan {galat} menjadi GalatApi', () => {
  it('kode, pesan, status, rincian, dan id permintaan terbaca', async () => {
    const rincian = { isian: [{ nama: 'teks', pesan: 'Minimal 10 karakter' }] };
    const { klien } = buatPalsu(() =>
      galatDari(422, 'VALIDASI_GAGAL', { rincian, id_permintaan: 'abc-1' }),
    );
    const galat = await tangkap(klien.post('/ulasan', {}));
    expect(galat).toBeInstanceOf(GalatApi);
    expect(galat).toBeInstanceOf(Error);
    expect(galat).toMatchObject({
      kode: 'VALIDASI_GAGAL',
      pesan: 'Pesan VALIDASI_GAGAL',
      message: 'Pesan VALIDASI_GAGAL',
      status: 422,
      rincian,
      idPermintaan: 'abc-1',
    });
    expect(apakahGalatApi(galat, 'VALIDASI_GAGAL')).toBe(true);
    expect(apakahGalatApi(galat, 'TIDAK_DITEMUKAN')).toBe(false);
  });

  it('respons tanpa {galat} (mis. HTML 502) menjadi RESPON_TIDAK_DIKENAL', async () => {
    const { klien } = buatPalsu(() => ({ status: 502, data: '<html>Bad Gateway</html>' }));
    const galat = await tangkap(klien.get('/kantor-pos'));
    expect(galat).toMatchObject({ kode: 'RESPON_TIDAK_DIKENAL', status: 502 });
  });

  it('batas waktu habis menjadi WAKTU_HABIS', async () => {
    const { klien } = buatPalsu(
      (config) => new AxiosError('timeout', AxiosError.ETIMEDOUT, config, {}),
    );
    const galat = await tangkap(klien.get('/kantor-pos'));
    expect(galat).toMatchObject({ kode: 'WAKTU_HABIS', status: null });
  });

  it.each([AxiosError.ERR_NETWORK, AxiosError.ECONNABORTED])(
    '%s (tanpa respons) menjadi JARINGAN_GAGAL',
    async (kode) => {
      const { klien } = buatPalsu((config) => new AxiosError('Gagal', kode, config, {}));
      const galat = await tangkap(klien.get('/kantor-pos'));
      expect(galat).toMatchObject({ kode: 'JARINGAN_GAGAL' });
    },
  );

  it('pembatalan tetap CanceledError, bukan GalatApi', async () => {
    const { klien } = buatPalsu((config) => new CanceledError(undefined, config));
    const galat = await tangkap(klien.get('/kantor-pos'));
    expect(galat).toBeInstanceOf(CanceledError);
    expect(galat).not.toBeInstanceOf(GalatApi);
  });
});

describe('401 SESI_BERAKHIR', () => {
  it('di /admin/... hanya mengosongkan sesi admin', async () => {
    simpanToken('user', 'token-user');
    simpanToken('admin', 'token-admin');
    const dengar = vi.fn();
    const lepas = saatSesiBerakhir(dengar);
    const { klien } = buatPalsu(() => galatDari(401, 'SESI_BERAKHIR'));
    await tangkap(klien.get('/admin/ringkasan'));
    lepas();
    expect(bacaToken('admin')).toBeNull();
    expect(bacaToken('user')).toBe('token-user');
    expect(dengar).toHaveBeenCalledExactlyOnceWith('admin');
  });

  it('di endpoint user hanya mengosongkan sesi user', async () => {
    simpanToken('user', 'token-user');
    simpanToken('admin', 'token-admin');
    const dengar = vi.fn();
    const lepas = saatSesiBerakhir(dengar);
    const { klien } = buatPalsu(() => galatDari(401, 'SESI_BERAKHIR'));
    await tangkap(klien.get('/saya'));
    lepas();
    expect(bacaToken('user')).toBeNull();
    expect(bacaToken('admin')).toBe('token-admin');
    expect(dengar).toHaveBeenCalledExactlyOnceWith('user');
  });

  it('401 lain (KREDENSIAL_SALAH) tidak menghapus token', async () => {
    simpanToken('admin', 'token-admin');
    const { klien } = buatPalsu(() => galatDari(401, 'KREDENSIAL_SALAH'));
    const galat = await tangkap(klien.post('/admin/masuk', {}));
    expect(galat.kode).toBe('KREDENSIAL_SALAH');
    expect(bacaToken('admin')).toBe('token-admin');
  });
});

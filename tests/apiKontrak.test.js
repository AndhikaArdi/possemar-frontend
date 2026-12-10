import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import klien from '@apis/client';
import { cocokkanPath } from '@apis/mock/layani';
import { RUTE_ADMIN } from '@apis/mock/ruteAdmin';
import { RUTE_USER } from '@apis/mock/ruteUser';
import * as akun from '@apis/akun';
import * as laporanSaran from '@apis/laporanSaran';
import * as notifikasi from '@apis/notifikasi';
import * as publik from '@apis/publik';
import * as saya from '@apis/saya';
import * as ulasan from '@apis/ulasan';
import * as adminAkun from '@apis/admin/akun';
import * as analitik from '@apis/admin/analitik';
import * as kantorPos from '@apis/admin/kantorPos';
import * as laporan from '@apis/admin/laporan';
import * as moderasi from '@apis/admin/moderasi';
import * as pekerjaan from '@apis/admin/pekerjaan';

const RUTE = [...RUTE_USER, ...RUTE_ADMIN];
const BUKAN_AXIOS = new Set(['U-12', 'U-13']);

const terkirim = [];
const adapterAsli = klien.defaults.adapter;

beforeEach(() => {
  terkirim.length = 0;
  klien.defaults.adapter = async (config) => {
    terkirim.push(config);
    return {
      data: { data: null },
      status: 200,
      statusText: 'OK',
      headers: { 'content-disposition': 'attachment; filename="possemar-ringkasan.xlsx"' },
      config,
    };
  };
});

afterEach(() => {
  klien.defaults.adapter = adapterAsli;
});

const ruteUntuk = (config) => {
  const path = config.url.split('?')[0];
  const method = config.method.toUpperCase();
  return RUTE.find((r) => r.method === method && cocokkanPath(r.path, path) !== null) ?? null;
};

const K = 'kunci-uji';
const berkas = () => new Blob(['x'], { type: 'image/jpeg' });

const PANGGILAN = [
  ['U-01', () => publik.beranda()],
  ['U-02', () => publik.ranking('kecepatan_layanan', { batas: 20 })],
  ['U-03', () => publik.ulasanTerbaru({ batas: 6 })],
  ['U-05', () => publik.ringkasanKantor()],
  ['U-06', () => publik.kantor(12)],
  ['U-07', () => publik.ulasanKantor(12, { batas: 10 })],
  ['U-08', () => publik.kecamatan()],
  ['U-09', () => publik.statistikWilayah()],
  ['U-10', () => publik.letsReview({ mode: 'acak' })],
  ['U-11', () => publik.info()],
  ['U-20', () => akun.daftar({ nama_tampilan: 'Uji', email: 'uji@example.com', kata_sandi: 'x' })],
  ['U-21', () => akun.masuk({ email: 'uji@example.com', kata_sandi: 'x' })],
  ['U-22', () => akun.masukGoogle({ id_token: 'x' })],
  ['U-23', () => akun.keluar()],
  ['U-24', () => saya.profil()],
  ['U-25', () => saya.ubahProfil({ nama_tampilan: 'Uji' })],
  ['U-26', () => saya.hapusAkun({ kata_sandi: 'x' })],
  ['U-27', () => saya.unggahFotoProfil(berkas())],
  ['U-28', () => saya.hapusFotoProfil()],
  ['U-29', () => saya.gantiKataSandi({ kata_sandi_lama: 'a', kata_sandi_baru: 'b' })],
  ['U-30', () => saya.hubungkanGoogle({ id_token: 'x' })],
  ['U-31', () => saya.simpanLokasi({ kecamatan_id: 3 })],
  ['U-32', () => saya.ulasan({ batas: 20 })],
  ['U-33', () => saya.favorit()],
  ['U-34', () => saya.tambahFavorit(12)],
  ['U-35', () => saya.hapusFavorit(12)],
  ['U-40', () => ulasan.kirim(12, { rating: 5, teks: 'Bagus', foto: [berkas()] })],
  ['U-41', () => ulasan.ubah(7, { rating: 4, foto_hapus: [3] })],
  ['U-42', () => ulasan.hapus(7)],
  ['U-43', () => ulasan.tandaiMembantu(7)],
  ['U-44', () => ulasan.batalMembantu(7)],
  ['U-45', () => ulasan.laporkan(7, { alasan: 'spam' })],
  ['U-46', () => ulasan.laporkanTempat(12, { jenis: 'jam_salah' })],
  ['U-47', () => laporanSaran.kirim({ topik: 'lainnya', pesan: 'Pesan uji' })],
  ['U-50', () => notifikasi.daftar({ batas: 5 })],
  ['U-51', () => notifikasi.jumlahBelumDibaca()],
  ['U-52', () => notifikasi.tandaiDibaca(4)],
  ['U-53', () => notifikasi.tandaiSemuaDibaca()],
  ['U-54', () => notifikasi.pesan()],
  ['U-55', () => notifikasi.detailPesan(2)],
  ['A-01', () => adminAkun.masuk({ email: 'a@example.com', kata_sandi: 'x' })],
  ['A-02', () => adminAkun.keluar()],
  ['A-03', () => adminAkun.saya()],
  ['A-04', () => adminAkun.ubahSaya({ nama: 'Uji' })],
  ['A-05', () => adminAkun.gantiKataSandi({ kata_sandi_lama: 'a', kata_sandi_baru: 'b' })],
  ['A-06', () => adminAkun.keluarSemua()],
  ['A-07', () => adminAkun.daftarAkun()],
  ['A-08', () => adminAkun.tambahAkun({ nama: 'Uji', email: 'u@example.com', peran: 'admin' })],
  ['A-09', () => adminAkun.ubahAkun(3, { aktif: false })],
  ['A-10', () => adminAkun.aturUlangSandi(3)],
  ['A-11', () => adminAkun.log({ aksi: 'masuk' })],
  ['A-20', () => analitik.ringkasan({ periode: '12b', sumber: 'semua' })],
  ['A-21', () => analitik.statusRingkasan()],
  ['A-22', () => analitik.wilayah({ periode: '90h' })],
  ['A-23', () => analitik.detailWilayah(4, { aspek: 'kebersihan' })],
  ['A-24', () => analitik.aspek('kebersihan', { periode: '30h' })],
  ['A-25', () => analitik.kantor({ urut: 'negatif' })],
  ['A-26', () => analitik.analisisKantor(12)],
  ['A-27', () => analitik.riwayatKantor(12)],
  ['A-28', () => analitik.eksporData({ contoh: 1 })],
  ['A-29', () => analitik.unduhExcel({ cakupan: 'ulasan' })],
  ['A-40', () => moderasi.ulasan({ q: 'antre' })],
  ['A-41', () => moderasi.detailUlasan(7)],
  ['A-42', () => moderasi.sembunyikan(7, { alasan: 'spam' })],
  ['A-43', () => moderasi.munculkan(7)],
  ['A-44', () => moderasi.tetapSembunyikan(7, { alasan: 'spam' })],
  ['A-45', () => moderasi.ulasanDisembunyikan({ perlu_tinjau: 1 })],
  ['A-46', () => laporan.laporanUlasan()],
  ['A-47', () => laporan.detailLaporanUlasan(7)],
  ['A-48', () => laporan.tinjauLaporanUlasan(7)],
  ['A-49', () => laporan.laporanTempat()],
  ['A-50', () => laporan.tinjauLaporanTempat(2)],
  ['A-51', () => laporan.laporanSaran()],
  ['A-52', () => laporan.detailLaporanSaran(2)],
  ['A-53', () => laporan.balas(2, { judul: 'Terima kasih', isi: 'Isi balasan uji' }, K)],
  ['A-54', () => laporan.balasanLaporan()],
  ['A-60', () => kantorPos.dataKantor({ filter: 'tanpa_kecamatan' })],
  ['A-61', () => kantorPos.ubahKantor(12, { telepon: '024' })],
  ['A-62', () => kantorPos.sembunyikanKantor(12, { alasan: 'tutup_permanen' })],
  ['A-63', () => kantorPos.munculkanKantor(12)],
  ['A-64', () => kantorPos.ubahTarget(12, { aktif: false })],
  ['A-65', () => kantorPos.tambahKantor({ place_id: 'ChIJuji' }, K)],
  ['A-66', () => kantorPos.pratinjauTambah(205)],
  ['A-67', () => kantorPos.simpanTambah(205, { kecamatan_id: 3 })],
  ['A-70', () => pekerjaan.perbaruiData({ tetap_jalankan: true }, K)],
  ['A-71', () => pekerjaan.persiapanPerbarui()],
  ['A-72', () => pekerjaan.setujuiTempat(201, 12)],
  ['A-73', () => pekerjaan.jalankanAnalisis({ mode: 'biasa' }, K)],
  ['A-75', () => pekerjaan.aktif()],
  ['A-76', () => pekerjaan.daftar({ jenis: 'perbarui_data' })],
  ['A-77', () => pekerjaan.detail(201)],
  ['A-78', () => pekerjaan.batalkan(201, { paksa: true })],
  ['A-79', () => pekerjaan.tempat(201, { sejak: '2026-12-01T00:00:00+07:00' })],
  ['A-80', () => pekerjaan.batch(202)],
  ['A-81', () => pekerjaan.terbaru(202)],
  ['A-82', () => pekerjaan.perubahan(201)],
  ['A-83', () => pekerjaan.log(201)],
  ['A-85', () => pekerjaan.antreanAnalisis()],
  ['A-86', () => pekerjaan.perkembanganData()],
  ['A-87', () => pekerjaan.hitungUlangStatistik()],
];

describe('fungsi API sesuai daftar endpoint', () => {
  it.each(PANGGILAN)('%s mengenai rute tiruan yang sama', async (kode, panggil) => {
    await panggil();
    expect(terkirim).toHaveLength(1);
    expect(ruteUntuk(terkirim[0])?.kode).toBe(kode);
  });

  it('setiap endpoint user dan admin punya tepat satu fungsi API', () => {
    const dipanggil = PANGGILAN.map(([kode]) => kode);
    const harus = RUTE.map((r) => r.kode).filter((kode) => !BUKAN_AXIOS.has(kode));
    expect(new Set(dipanggil).size).toBe(dipanggil.length);
    expect([...dipanggil].sort()).toEqual([...harus].sort());
  });
});

describe('isi permintaan', () => {
  it.each([
    [
      'A-53',
      () => laporan.balas(2, { judul: 'Hal', isi: 'Isi' }, K),
      (k) => laporan.balas(2, {}, k),
    ],
    ['A-65', () => kantorPos.tambahKantor({}, K), (k) => kantorPos.tambahKantor({}, k)],
    ['A-70', () => pekerjaan.perbaruiData({}, K), (k) => pekerjaan.perbaruiData({}, k)],
    ['A-73', () => pekerjaan.jalankanAnalisis({}, K), (k) => pekerjaan.jalankanAnalisis({}, k)],
  ])(
    '%s (IK) mengirim Idempotency-Key dan menolak bila kunci kosong',
    async (_kode, panggil, tanpa) => {
      await panggil();
      expect(terkirim[0].headers.get('Idempotency-Key')).toBe(K);
      expect(() => tanpa(undefined)).toThrow('Idempotency-Key wajib');
      expect(terkirim).toHaveLength(1);
    },
  );

  it('endpoint lain tidak mengirim Idempotency-Key', async () => {
    await pekerjaan.setujuiTempat(201, 12);
    await moderasi.sembunyikan(7, { alasan: 'spam' });
    terkirim.forEach((config) => expect(config.headers.get('Idempotency-Key')).toBeFalsy());
  });

  it('U-40 multipart: foto berulang dengan nama `foto`, isian kosong dilewati', async () => {
    await ulasan.kirim(12, { rating: 5, teks: 'Bagus', foto: [berkas(), berkas()], x: undefined });
    const form = terkirim[0].data;
    expect(form).toBeInstanceOf(FormData);
    expect(form.get('rating')).toBe('5');
    expect(form.get('teks')).toBe('Bagus');
    expect(form.getAll('foto')).toHaveLength(2);
    expect(form.has('x')).toBe(false);
  });

  it('U-27 multipart field `foto` (satu berkas)', async () => {
    await saya.unggahFotoProfil(berkas());
    expect(terkirim[0].data.getAll('foto')).toHaveLength(1);
  });

  it('path di-encode dan parameter diteruskan', async () => {
    await publik.ranking('aspek/aneh', { batas: 5, sebelum: undefined });
    expect(terkirim[0].url).toBe('/ranking/aspek%2Faneh');
    expect(terkirim[0].params).toEqual({ batas: 5, sebelum: undefined });
  });

  it('A-29: unduh Excel sebagai blob dengan nama dari Content-Disposition', async () => {
    const hasil = await analitik.unduhExcel({ periode: '12b' });
    expect(terkirim[0].responseType).toBe('blob');
    expect(hasil.nama).toBe('possemar-ringkasan.xlsx');
    expect(analitik.namaDariHeader("attachment; filename*=UTF-8''data%20uji.xlsx")).toBe(
      'data uji.xlsx',
    );
    expect(analitik.namaDariHeader(undefined)).toBeNull();
  });

  it('fungsi API mengembalikan badan {data, meta}; 204 menjadi null', async () => {
    expect(await publik.info()).toEqual({ data: null });
    klien.defaults.adapter = async (config) => ({ data: '', status: 204, headers: {}, config });
    expect(await saya.hapusFavorit(12)).toBeNull();
  });
});

export const KODE_GALAT_SERVER = Object.freeze([
  'PERMINTAAN_TIDAK_VALID',
  'BELUM_MASUK',
  'SESI_BERAKHIR',
  'KREDENSIAL_SALAH',
  'AKSES_DITOLAK',
  'WAJIB_GANTI_SANDI',
  'TIDAK_DITEMUKAN',
  'TIDAK_TERSEDIA',
  'PEKERJAAN_BERJALAN',
  'SUDAH_ADA',
  'EMAIL_TERPAKAI',
  'EMAIL_TERDAFTAR_KATA_SANDI',
  'KEADAAN_BERUBAH',
  'JEDA_BELUM_LEWAT',
  'BERKAS_TERLALU_BESAR',
  'JENIS_BERKAS_DITOLAK',
  'VALIDASI_GAGAL',
  'TERLALU_SERING',
  'GALAT_SERVER',
  'LAYANAN_LUAR_GAGAL',
  'KUOTA_FOTO_PENUH',
]);

export const PESAN_GALAT_KLIEN = Object.freeze({
  WAKTU_HABIS: 'Server terlalu lama menjawab. Coba lagi sebentar lagi.',
  JARINGAN_GAGAL: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
  RESPON_TIDAK_DIKENAL: 'Terjadi kesalahan pada server. Coba lagi sebentar lagi.',
});

export class GalatApi extends Error {
  constructor({ kode, pesan, status = null, rincian = null, idPermintaan = null }) {
    super(pesan);
    this.name = 'GalatApi';
    this.kode = kode;
    this.pesan = pesan;
    this.status = status;
    this.rincian = rincian;
    this.idPermintaan = idPermintaan;
  }
}

export const apakahGalatApi = (galat, kode) =>
  galat instanceof GalatApi && (kode === undefined || galat.kode === kode);

const galatKlien = (kode, status = null) =>
  new GalatApi({ kode, pesan: PESAN_GALAT_KLIEN[kode], status });

export const keGalatApi = (galat) => {
  if (galat?.name === 'CanceledError' || galat?.code === 'ERR_CANCELED') return galat;

  const respons = galat?.response;
  if (!respons) {
    return galatKlien(galat?.code === 'ETIMEDOUT' ? 'WAKTU_HABIS' : 'JARINGAN_GAGAL');
  }

  const isi = respons.data?.galat;
  if (!isi || typeof isi.kode !== 'string') {
    return galatKlien('RESPON_TIDAK_DIKENAL', respons.status);
  }

  return new GalatApi({
    kode: isi.kode,
    pesan: typeof isi.pesan === 'string' ? isi.pesan : PESAN_GALAT_KLIEN.RESPON_TIDAK_DIKENAL,
    status: respons.status,
    rincian: isi.rincian ?? null,
    idPermintaan: isi.id_permintaan ?? null,
  });
};

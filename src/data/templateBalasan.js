// Template balasan Laporan & Saran (fitur_admin_moderasi.md 2.3, [DIPUTUSKAN 2026-11-25]: konstanta
// frontend). {nama}, {tanggal} (tanggal pesan user), {hal} diisi otomatis; bagian [...] wajib
// dilengkapi admin sebelum dikirim.
export const TEMPLATE_BALASAN = Object.freeze([
  Object.freeze({
    kode: 'terima_kasih',
    label: 'Terima kasih atas saran',
    judul: 'Terima kasih atas saran Anda',
    isi:
      'Halo {nama},\n\nTerima kasih atas saran yang Anda kirimkan pada {tanggal}. Kami sudah ' +
      'membaca usulan Anda tentang {hal} dan sangat menghargainya. Saran ini kami catat sebagai ' +
      'bahan pertimbangan pengembangan PosSemar berikutnya.\n\nSalam, Tim PosSemar',
  }),
  Object.freeze({
    kode: 'ditindaklanjuti',
    label: 'Laporan ditindaklanjuti',
    judul: 'Laporan Anda sudah kami tindak lanjuti',
    isi:
      'Halo {nama},\n\nLaporan yang Anda berikan pada {tanggal} mengenai {hal} sudah kami ' +
      'tindak lanjuti. [Tindakan yang diambil, mis. "Nomor telepon kantor pos tersebut kini ' +
      'sudah kami perbarui."]\n\nTerima kasih telah membantu kami menjaga informasi di PosSemar ' +
      'tetap akurat.\n\nSalam, Tim PosSemar',
  }),
  Object.freeze({
    kode: 'info_tambahan',
    label: 'Butuh info tambahan',
    judul: 'Kami membutuhkan informasi tambahan',
    isi:
      'Halo {nama},\n\nTerima kasih atas laporan Anda pada {tanggal} mengenai {hal}. Agar dapat ' +
      'kami tindak lanjuti, mohon kirimkan laporan baru melalui halaman Laporan & Saran dengan ' +
      'menyertakan [informasi yang dibutuhkan].\n\nSalam, Tim PosSemar',
  }),
  Object.freeze({
    kode: 'di_luar_cakupan',
    label: 'Di luar cakupan PosSemar',
    judul: 'Tanggapan atas pesan Anda',
    isi:
      'Halo {nama},\n\nTerima kasih telah menghubungi kami pada {tanggal}. Pesan Anda mengenai ' +
      '{hal} berada di luar cakupan PosSemar, yang berfokus pada informasi dan ulasan kantor ' +
      'pos. Untuk keluhan kiriman atau paket, silakan menghubungi layanan pengaduan resmi Pos ' +
      'Indonesia.\n\nSalam, Tim PosSemar',
  }),
]);

// Bagian [ … ] yang belum diganti (dicek juga di backend, A-53)
export const POLA_KURUNG = /\[[^\]]*\]/;

export const isiTemplate = (teks, { nama, tanggal, hal }) =>
  teks.replaceAll('{nama}', nama).replaceAll('{tanggal}', tanggal).replaceAll('{hal}', hal);

// Judul bila tidak memakai template (2.3)
export const judulBawaan = (hal) => `Tanggapan atas laporan Anda: ${hal}`;

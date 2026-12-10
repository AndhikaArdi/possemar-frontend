export const ASPEK = Object.freeze([
  {
    kode: 'pelayanan_petugas_staf',
    label: 'Pelayanan petugas',
    labelPendek: 'Pelayanan petugas',
    judulTerbaik: 'Pelayanan petugas terbaik',
    definisi: 'sikap dan kompetensi petugas yang ditemui langsung.',
    cakupan:
      'petugas loket, satpam, CS yang ditemui langsung, petugas administrasi di loket, penjelasan prosedur, dan etika kerja (main HP, ngobrol, dioper-oper).',
  },
  {
    kode: 'waktu_tunggu_antrean',
    label: 'Waktu tunggu & antrean',
    labelPendek: 'Waktu tunggu',
    judulTerbaik: 'Antrean paling cepat',
    definisi: 'lama dan kelancaran proses antre.',
    cakupan:
      'durasi antre, kepadatan pengunjung, mesin nomor, kejelasan panggilan, kecepatan transaksi, jumlah loket aktif, dan gangguan sistem atau jaringan di loket.',
  },
  {
    kode: 'pengiriman_kurir',
    label: 'Pengiriman & kurir',
    labelPendek: 'Pengiriman',
    judulTerbaik: 'Pengiriman paling andal',
    definisi: 'keandalan pengiriman sampai tujuan.',
    cakupan:
      'ketepatan waktu, kondisi barang, jangkauan antar, tracking atau resi, gagal antar, sikap kurir, kurir yang menghubungi penerima, dan klaim barang rusak atau hilang di loket.',
  },
  {
    kode: 'lokasi_aksesibilitas',
    label: 'Lokasi & akses',
    labelPendek: 'Lokasi & akses',
    judulTerbaik: 'Paling mudah dijangkau',
    definisi: 'menemukan dan menjangkau gedung.',
    cakupan:
      'akurasi titik di peta, plang, akses jalan masuk, tangga atau tidak ada ramp menuju pintu, serta patokan atau letak gedung (dekat alun-alun, alamat, di tengah kota). Keramaian jalan di depan kantor juga masuk aspek ini.',
  },
  {
    kode: 'fasilitas_parkir',
    label: 'Parkir',
    labelPendek: 'Parkir',
    judulTerbaik: 'Parkir paling nyaman',
    definisi: 'ketersediaan dan pengelolaan parkir.',
    cakupan:
      'lahan parkir, tarif parkir, juru parkir liar, parkir di bahu jalan, parkir penuh, keamanan kendaraan, dan keamanan di area parkir.',
  },
  {
    kode: 'lingkungan_gedung_fasilitas_fisik',
    label: 'Gedung & fasilitas',
    labelPendek: 'Gedung',
    judulTerbaik: 'Gedung paling nyaman',
    definisi: 'kondisi bangunan dan kenyamanan ruang tunggu.',
    cakupan:
      'kebersihan, toilet, mushola, kursi tunggu, AC atau suhu, sirkulasi udara, aroma, kondisi gedung, meja formulir, alat tulis, colokan, papan informasi, dan fasilitas disabilitas di dalam gedung.',
  },
  {
    kode: 'jam_operasional',
    label: 'Jam operasional',
    labelPendek: 'Jam operasional',
    judulTerbaik: 'Jam layanan paling sesuai',
    definisi: 'kesesuaian waktu buka-tutup dengan jadwal.',
    cakupan:
      'tutup lebih awal, telat buka, selisih jam di Google Maps dengan kenyataan, layanan Sabtu atau hari libur, dan loket kosong saat istirahat.',
  },
  {
    kode: 'layanan_keuangan_nonlogistik',
    label: 'Layanan keuangan',
    labelPendek: 'Layanan keuangan',
    judulTerbaik: 'Layanan keuangan terbaik',
    definisi: 'layanan di luar pengiriman barang.',
    cakupan:
      'pensiun (Taspen/Asabri), bansos dan program bantuan pemerintah, pembayaran tagihan, pajak, materai atau prangko, wesel, dan setoran.',
  },
  {
    kode: 'layanan_kontak_pengaduan',
    label: 'Kontak & pengaduan',
    labelPendek: 'Kontak & pengaduan',
    judulTerbaik: 'Respons pengaduan terbaik',
    definisi: 'komunikasi jarak jauh yang dilakukan pelanggan ke kantor pos.',
    cakupan:
      'telepon yang tidak diangkat, WA, email, medsos, call center, kecepatan balasan, tindak lanjut komplain, serta ketersediaan dan keaktifan kontak. Keluhan fitur aplikasi tidak termasuk.',
  },
  {
    kode: 'tarif_biaya_admin',
    label: 'Tarif & biaya admin',
    labelPendek: 'Tarif & biaya',
    judulTerbaik: 'Tarif paling sesuai',
    definisi: 'kewajaran harga dan biaya.',
    cakupan:
      'ongkir, biaya packing, asuransi, biaya tambahan yang tidak tertulis di struk, dan perbandingan dengan ekspedisi swasta.',
  },
]);

const PETA_ASPEK = new Map(ASPEK.map((a) => [a.kode, a]));

export const cariAspek = (kode) => PETA_ASPEK.get(kode) ?? null;

// Aspek ke-11 hasil model; hanya di halaman admin tertentu (tab Analisis per Aspek, label ulasan)
export const ASPEK_LAINNYA = Object.freeze({
  kode: 'lainnya',
  label: 'Lainnya',
  labelPendek: 'Lainnya',
  definisi: 'relevan dengan kantor pos tetapi di luar 10 aspek lain.',
  // Cakupan `lainnya` berupa daftar di daftar_11_aspek.md; 10 aspek lain berupa satu kalimat
  cakupan: Object.freeze([
    'aplikasi digital (POSAJA, POSPAY, dan lainnya);',
    'website PosIND;',
    'keamanan kantor secara keseluruhan;',
    'kehilangan barang pribadi di area kantor;',
    'layanan pendukung non-inti;',
    'kantor pindah tanpa informasi lokasi baru.',
  ]),
});

// 11 aspek untuk halaman Analisis per Aspek (10 aspek + lainnya); kode tak dikenal → null
export const cariAspekAdmin = (kode) =>
  kode === ASPEK_LAINNYA.kode ? ASPEK_LAINNYA : cariAspek(kode);

// Label untuk kode aspek mana pun (10 aspek + lainnya); kode tak dikenal ditampilkan apa adanya
export const labelPendekAspek = (kode) =>
  kode === ASPEK_LAINNYA.kode ? ASPEK_LAINNYA.labelPendek : (cariAspek(kode)?.labelPendek ?? kode);

// Sentimen dari backend apa adanya (bentuk_respons_admin.md 9 no. 6); label Indonesia di frontend
export const LABEL_SENTIMEN = Object.freeze({
  positive: 'positif',
  neutral: 'netral',
  negative: 'negatif',
});

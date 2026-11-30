export const ASPEK = Object.freeze([
  {
    kode: 'pelayanan_petugas_staf',
    label: 'Pelayanan petugas',
    labelPendek: 'Pelayanan petugas',
    judulTerbaik: 'Pelayanan petugas terbaik',
  },
  {
    kode: 'waktu_tunggu_antrean',
    label: 'Waktu tunggu & antrean',
    labelPendek: 'Waktu tunggu',
    judulTerbaik: 'Antrean paling cepat',
  },
  {
    kode: 'pengiriman_kurir',
    label: 'Pengiriman & kurir',
    labelPendek: 'Pengiriman',
    judulTerbaik: 'Pengiriman paling andal',
  },
  {
    kode: 'lokasi_aksesibilitas',
    label: 'Lokasi & akses',
    labelPendek: 'Lokasi & akses',
    judulTerbaik: 'Paling mudah dijangkau',
  },
  {
    kode: 'fasilitas_parkir',
    label: 'Parkir',
    labelPendek: 'Parkir',
    judulTerbaik: 'Parkir paling nyaman',
  },
  {
    kode: 'lingkungan_gedung_fasilitas_fisik',
    label: 'Gedung & fasilitas',
    labelPendek: 'Gedung',
    judulTerbaik: 'Gedung paling nyaman',
  },
  {
    kode: 'jam_operasional',
    label: 'Jam operasional',
    labelPendek: 'Jam operasional',
    judulTerbaik: 'Jam layanan paling sesuai',
  },
  {
    kode: 'layanan_keuangan_nonlogistik',
    label: 'Layanan keuangan',
    labelPendek: 'Layanan keuangan',
    judulTerbaik: 'Layanan keuangan terbaik',
  },
  {
    kode: 'layanan_kontak_pengaduan',
    label: 'Kontak & pengaduan',
    labelPendek: 'Kontak & pengaduan',
    judulTerbaik: 'Respons pengaduan terbaik',
  },
  {
    kode: 'tarif_biaya_admin',
    label: 'Tarif & biaya admin',
    labelPendek: 'Tarif & biaya',
    judulTerbaik: 'Tarif paling sesuai',
  },
]);

const PETA_ASPEK = new Map(ASPEK.map((a) => [a.kode, a]));

export const cariAspek = (kode) => PETA_ASPEK.get(kode) ?? null;

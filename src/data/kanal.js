// Kanal kontak dan media sosial: satu berkas untuk Footer dan Hubungi Kami

export const KONTAK = Object.freeze({
  email: 'possemar@example.com',
  whatsapp: {
    nomor: '+62 800 0000 0000',
    disamarkan: '+62 8•• •••• ••••',
  },
});

// `kode` = lencana teks cadangan bila ikon merek tidak tersedia
export const MEDIA_SOSIAL = Object.freeze(
  [
    { kunci: 'instagram', nama: 'Instagram', kode: 'IG', akun: '@possemar', bisaSalin: true },
    {
      kunci: 'whatsapp',
      nama: 'WhatsApp',
      kode: 'WA',
      akun: KONTAK.whatsapp.nomor,
      bisaSalin: true,
    },
    { kunci: 'x', nama: 'X', kode: 'X', akun: '@PoSemar', bisaSalin: true },
    { kunci: 'youtube', nama: 'YouTube', kode: 'YT', akun: 'PosSemar', bisaSalin: false },
    { kunci: 'tiktok', nama: 'TikTok', kode: 'TT', akun: '@possemar', bisaSalin: true },
  ].map((m) => Object.freeze({ ...m, ke: `/kanal/${m.kunci}` })),
);

// Kanal di Hubungi Kami (urutan kanvas): email dan WhatsApp dulu, lalu media sosial.
// `disamarkan`: nilai yang tampil sebelum "Lihat nomor"; `labelBuka`: teks tombol Buka.
const LABEL_BUKA = { whatsapp: 'Buka WhatsApp' };
const URUTAN = ['whatsapp', 'instagram', 'x', 'youtube', 'tiktok'];

export const KANAL_KONTAK = Object.freeze([
  Object.freeze({
    kunci: 'email',
    nama: 'Email',
    kode: '@',
    akun: KONTAK.email,
    bisaSalin: true,
    ke: '/kanal/email',
    labelBuka: 'Kirim email',
    disamarkan: null,
  }),
  ...URUTAN.map((kunci) => {
    const m = MEDIA_SOSIAL.find((x) => x.kunci === kunci);
    return Object.freeze({
      ...m,
      labelBuka: LABEL_BUKA[kunci] ?? 'Buka',
      disamarkan: kunci === 'whatsapp' ? KONTAK.whatsapp.disamarkan : null,
    });
  }),
]);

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

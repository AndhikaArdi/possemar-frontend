import { BATAS_MINIMAL_ULASAN } from '@data/batas';

// Popular Topics di Hubungi Kami. Angka dan aturan di jawaban harus sama dengan aturan web
// (batas ulasan untuk skor, satu ulasan per akun per kantor pos); ubah keduanya bersamaan.
export const TOPIK_POPULER = Object.freeze(
  [
    [
      'sumber-data',
      'Dari mana data rating dan ulasan berasal?',
      'Dari dua sumber: ulasan Google Maps yang diperbarui berkala, dan ulasan yang ditulis pengguna PosSemar. Rating umum dihitung dari semua ulasan yang tersimpan di PosSemar.',
    ],
    [
      'skor-aspek',
      'Bagaimana skor aspek dihitung?',
      'Setiap ulasan dibaca otomatis oleh model untuk menemukan aspek yang dibahas (mis. antrean atau pelayanan) beserta sentimennya. Skor 0-100 dihitung dari perbandingan ulasan positif, netral, dan negatif pada aspek itu.',
    ],
    [
      'data-kurang',
      'Kenapa ada tulisan "Data kurang"?',
      `Skor baru ditampilkan bila ada minimal ${BATAS_MINIMAL_ULASAN} ulasan yang membahas aspek itu. Untuk urutan peringkat, skor kantor pos dengan sedikit ulasan juga ditarik ke rata-rata kota, supaya satu-dua ulasan tidak langsung membuatnya juara.`,
    ],
    [
      'skor-belum-berubah',
      'Kenapa skor belum berubah setelah saya menulis ulasan?',
      'Rating langsung ikut dihitung, tetapi skor aspek diperbarui berkala setelah analisis ulasan berikutnya selesai.',
    ],
    [
      'ubah-ulasan',
      'Bagaimana cara mengubah atau menghapus ulasan saya?',
      'Masuk, buka Profil, lalu pilih Ulasan saya. Di sana ada tombol Edit dan Hapus. Satu akun hanya bisa punya satu ulasan per kantor pos.',
    ],
    [
      'ulasan-disembunyikan',
      'Kenapa ulasan saya disembunyikan?',
      'Ulasan bisa disembunyikan admin bila melanggar aturan, mis. berisi kata kasar atau spam. Anda tetap bisa melihat ulasan itu beserta alasannya di Profil.',
    ],
    [
      'apa-itu',
      'Apa itu PosSemar?',
      'PosSemar adalah web analisis ulasan kantor pos se-Kota Semarang, dikembangkan untuk Pos Indonesia cabang Semarang agar layanan bisa terus dibenahi. Untuk keluhan kiriman atau paket, gunakan layanan pengaduan resmi Pos Indonesia.',
    ],
    [
      'hapus-akun',
      'Bagaimana cara menghapus akun?',
      'Buka Profil, pilih Akun & keamanan, lalu Hapus akun. Ulasan, foto, dan data lain milik akun ikut terhapus dan tidak bisa dikembalikan.',
    ],
  ].map(([kunci, tanya, jawab]) => Object.freeze({ kunci, tanya, jawab })),
);

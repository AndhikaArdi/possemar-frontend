// Jam operasional: {senin: [["08:00","15:00"]], ..., minggu: []}; [] = tutup, null = tidak
// diketahui. Waktu dihitung di Asia/Jakarta (UTC+7 tetap, tanpa musim panas).
export const KUNCI_HARI = Object.freeze([
  'minggu',
  'senin',
  'selasa',
  'rabu',
  'kamis',
  'jumat',
  'sabtu',
]);

const LABEL_HARI = Object.freeze({
  minggu: 'Minggu',
  senin: 'Senin',
  selasa: 'Selasa',
  rabu: 'Rabu',
  kamis: 'Kamis',
  jumat: 'Jumat',
  sabtu: 'Sabtu',
});

const WIB_MS = 7 * 60 * 60 * 1000;
const SEHARI = 24 * 60;

export const waktuWib = (tanggal) => {
  const t = new Date(new Date(tanggal).getTime() + WIB_MS);
  return { hari: t.getUTCDay(), menit: t.getUTCHours() * 60 + t.getUTCMinutes() };
};

const keMenit = (jam) => {
  const [j, m] = jam.split(':').map(Number);
  return j * 60 + m;
};

// 900 -> "15.00", 1440 -> "24.00"
const keJam = (menit) => {
  const m = menit > SEHARI ? menit - SEHARI : menit;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`;
};

// Rentang yang melewati tengah malam (["20:00","02:00"]) diperpanjang ke hari berikutnya
const rentangHari = (jam, indeks) =>
  (jam[KUNCI_HARI[indeks]] ?? []).map(([a, b]) => {
    const mulai = keMenit(a);
    const akhir = keMenit(b);
    return [mulai, akhir <= mulai ? akhir + SEHARI : akhir];
  });

const rentangAktif = (jam, { hari, menit }) => {
  const hariIni = rentangHari(jam, hari).find(([a, b]) => menit >= a && menit < b);
  if (hariIni) return hariIni;
  const lintas = rentangHari(jam, (hari + 6) % 7).find(([, b]) => b > SEHARI && menit < b - SEHARI);
  return lintas ? [0, lintas[1] - SEHARI] : null;
};

export const sedangBuka = (jam, sekarang = new Date()) =>
  jam ? rentangAktif(jam, waktuWib(sekarang)) !== null : null;

// Filter pencarian "Buka hari Senin" dan seterusnya
export const bukaPadaHari = (jam, kunciHari) => Boolean(jam?.[kunciHari]?.length);

const bukaBerikutnya = (jam, { hari, menit }) => {
  const nanti = rentangHari(jam, hari).find(([a]) => a > menit);
  if (nanti) return { selisihHari: 0, hari: KUNCI_HARI[hari], jam: keJam(nanti[0]) };
  for (let i = 1; i <= 7; i += 1) {
    const indeks = (hari + i) % 7;
    const pertama = rentangHari(jam, indeks)[0];
    if (pertama) return { selisihHari: i, hari: KUNCI_HARI[indeks], jam: keJam(pertama[0]) };
  }
  return null;
};

// {buka: true|false|null, teks}; teks null bila jam tidak diketahui (tampilkan teks asli)
export const statusBuka = (jam, sekarang = new Date()) => {
  if (!jam) return { buka: null, teks: null };
  const waktu = waktuWib(sekarang);
  const aktif = rentangAktif(jam, waktu);
  if (aktif) {
    const seharian = aktif[0] === 0 && aktif[1] >= SEHARI;
    return {
      buka: true,
      teks: seharian ? 'Buka 24 jam' : `Buka sekarang · tutup ${keJam(aktif[1])}`,
    };
  }
  const nanti = bukaBerikutnya(jam, waktu);
  if (!nanti) return { buka: false, teks: 'Tutup' };
  const kapan = ['', 'besok '][nanti.selisihHari] ?? `${LABEL_HARI[nanti.hari]} `;
  return { buka: false, teks: `Tutup · buka ${kapan}${nanti.jam}` };
};

// Urutan baris jam operasional di Detail Lokasi: Senin dulu
export const HARI_TAMPIL = Object.freeze([
  'senin',
  'selasa',
  'rabu',
  'kamis',
  'jumat',
  'sabtu',
  'minggu',
]);

export const hariIniWib = (sekarang = new Date()) => KUNCI_HARI[waktuWib(sekarang).hari];

// [["08:00","15:00"],["16:00","18:00"]] -> "08.00–15.00, 16.00–18.00"; [] -> "Tutup"
export const teksRentangJam = (rentang) => {
  if (!rentang?.length) return 'Tutup';
  return rentang
    .map(([a, b]) => {
      const mulai = keMenit(a);
      const akhir = keMenit(b);
      if (mulai === akhir || (mulai === 0 && akhir >= SEHARI)) return 'Buka 24 jam';
      return `${keJam(mulai)}–${keJam(akhir)}`;
    })
    .join(', ');
};

// Baris {kunci, hari, jam, hariIni} untuk tabel jam: dari hasil parse, atau teks asli dari Google
// bila parse gagal; [] bila tidak ada data jam sama sekali
export const jadwalMingguan = (jam, teks, sekarang = new Date()) => {
  const hariIni = hariIniWib(sekarang);
  if (jam) {
    return HARI_TAMPIL.map((kunci) => ({
      kunci,
      hari: LABEL_HARI[kunci],
      jam: teksRentangJam(jam[kunci]),
      hariIni: kunci === hariIni,
    }));
  }
  return (teks ?? []).map((t, i) => ({
    kunci: `${i}-${t.hari}`,
    hari: t.hari,
    jam: t.jam,
    hariIni: String(t.hari).toLocaleLowerCase('id') === hariIni,
  }));
};

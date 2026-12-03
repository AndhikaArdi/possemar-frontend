import { FILTER_BAWAAN, PERIODE } from '@data/periode';
import { tanggalPendek } from './format';

// Batas hari dan bulan memakai Asia/Jakarta (UTC+7 tetap)
const WIB_MS = 7 * 60 * 60 * 1000;
const HARI_MS = 24 * 60 * 60 * 1000;
const JUMLAH_HARI = { '30h': 30, '90h': 90 };

const awalHariWib = (ms) => Math.floor((ms + WIB_MS) / HARI_MS) * HARI_MS - WIB_MS;

const hariDalamBulan = (tahun, bulan) => new Date(Date.UTC(tahun, bulan + 1, 0)).getUTCDate();

// 30h/90h: 30/90 hari terakhir termasuk hari ini. 12b: tanggal yang sama 12 bulan lalu
// (29 Feb -> 28 Feb). lalu: rentang sama panjang tepat sebelumnya. Periode tak dikenal = bawaan.
export const rentangPeriode = (periode, sekarang = new Date()) => {
  const nilai = PERIODE.some((p) => p.nilai === periode) ? periode : FILTER_BAWAAN.periode;
  const sampai = new Date(sekarang).getTime();
  if (nilai === 'semua') return { dari: null, sampai: new Date(sampai), lalu: null };

  let dari;
  if (nilai === '12b') {
    const t = new Date(sampai + WIB_MS);
    const tahun = t.getUTCFullYear() - 1;
    const bulan = t.getUTCMonth();
    const tanggal = Math.min(t.getUTCDate(), hariDalamBulan(tahun, bulan));
    dari = Date.UTC(tahun, bulan, tanggal) - WIB_MS;
  } else {
    dari = awalHariWib(sampai) - (JUMLAH_HARI[nilai] - 1) * HARI_MS;
  }
  const panjang = sampai - dari;
  return {
    dari: new Date(dari),
    sampai: new Date(sampai),
    lalu: { dari: new Date(dari - panjang), sampai: new Date(dari) },
  };
};

const kunciBulan = (ms) => new Date(ms + WIB_MS).toISOString().slice(0, 7);

// Bulan kalender untuk grafik tren: [{bulan: '2025-11', sebagian}], bulan pertama yang tidak
// dimulai tanggal 1 pukul 00.00 WIB ditandai sebagian
export const bulanDalamRentang = (dari, sampai) => {
  const awal = new Date(dari).getTime();
  const t = new Date(awal + WIB_MS);
  const penuh = t.getUTCDate() === 1 && awal === awalHariWib(awal);
  const akhir = kunciBulan(new Date(sampai).getTime());
  const hasil = [];
  let tahun = t.getUTCFullYear();
  let bulan = t.getUTCMonth();
  for (;;) {
    const kunci = `${tahun}-${String(bulan + 1).padStart(2, '0')}`;
    hasil.push({ bulan: kunci, sebagian: hasil.length === 0 && !penuh });
    if (kunci >= akhir) return hasil;
    bulan += 1;
    if (bulan === 12) {
      bulan = 0;
      tahun += 1;
    }
  }
};

// '2026-01' -> 'Jan 2026'
export const labelBulan = (kunci) => {
  const [tahun, bulan] = kunci.split('-').map(Number);
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'UTC',
    month: 'short',
    year: 'numeric',
  }).format(new Date(Date.UTC(tahun, bulan - 1, 1)));
};

// "24 Nov 2025 – 24 Nov 2026"; tanpa awal: "Sampai 24 Nov 2026"
export const labelRentang = ({ dari, sampai }) =>
  dari ? `${tanggalPendek(dari)} – ${tanggalPendek(sampai)}` : `Sampai ${tanggalPendek(sampai)}`;

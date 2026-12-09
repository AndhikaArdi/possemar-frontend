import { describe, expect, it } from 'vitest';
import {
  FILTER_KOSONG,
  alamatCari,
  bacaParamCari,
  cariKantor,
  chipFilter,
  cocokTeks,
  hapusFilter,
  jumlahFilterAktif,
  kalimatHasil,
  rapikanFilter,
  saranCari,
  saringKantor,
  urutkanKantor,
} from '@helpers/filterPencarian';

const JAM_KANTOR = {
  senin: [['08:00', '15:00']],
  selasa: [['08:00', '15:00']],
  rabu: [['08:00', '15:00']],
  kamis: [['08:00', '15:00']],
  jumat: [['08:00', '14:00']],
  sabtu: [['08:00', '12:00']],
  minggu: [],
};

const aspek = (skor, jumlah, skorUrut = skor) => [
  { aspek: 'pelayanan_petugas_staf', skor, jumlah, skor_urut: skorUrut },
];

const KANTOR = [
  {
    id: 1,
    nama: 'Kantor Pos Banyumanik',
    alamat: 'Jl. Setiabudi No. 1',
    kecamatan_id: 1,
    lat: -7.06,
    lng: 110.42,
    rating_rata: 4.6,
    jumlah_ulasan: 120,
    jam_operasional: JAM_KANTOR,
    aspek: aspek(90, 40, 88),
  },
  {
    id: 2,
    nama: 'Kantor Pos Tembalang',
    alamat: 'Jl. Ngesrep Timur',
    kecamatan_id: 15,
    lat: -7.05,
    lng: 110.44,
    rating_rata: 3.4,
    jumlah_ulasan: 300,
    jam_operasional: { ...JAM_KANTOR, minggu: [['08:00', '12:00']] },
    aspek: aspek(60, 30, 61),
  },
  {
    id: 3,
    nama: 'Kantor Pos Pedurungan',
    alamat: null,
    kecamatan_id: 9,
    lat: null,
    lng: null,
    rating_rata: null,
    jumlah_ulasan: 0,
    jam_operasional: null,
    aspek: aspek(null, 2, null),
  },
  {
    id: 4,
    nama: 'Kantor Pos Semarang Tengah',
    alamat: 'Jl. Pemuda No. 4',
    kecamatan_id: 12,
    lat: -6.98,
    lng: 110.41,
    rating_rata: 4.1,
    jumlah_ulasan: 80,
    jam_operasional: JAM_KANTOR,
    aspek: aspek(null, 4, null),
  },
];

// Senin 10.00 WIB dan Minggu 10.00 WIB
const SENIN_PAGI = new Date('2026-11-30T03:00:00Z');
const MINGGU_PAGI = new Date('2026-12-06T03:00:00Z');

const id = (daftar) => daftar.map((k) => k.id);

describe('parameter URL /cari (P-08)', () => {
  it('membaca semua parameter dan menulisnya kembali dengan urutan tetap', () => {
    const alamat =
      '/cari?q=pos&kecamatan=15&aspek=pelayanan_petugas_staf&rating=4&buka=sabtu&cukup=1&urutan=terburuk';
    const filter = bacaParamCari(new URLSearchParams(alamat.split('?')[1]));
    expect(filter).toEqual({
      q: 'pos',
      kecamatan: 15,
      aspek: 'pelayanan_petugas_staf',
      rating: 4,
      buka: 'sabtu',
      cukup: true,
      urutan: 'terburuk',
    });
    expect(alamatCari(filter)).toBe(alamat);
  });

  it('nilai tidak sah dibuang; nilai bawaan tidak ditulis', () => {
    const filter = bacaParamCari(
      new URLSearchParams('kecamatan=99&aspek=lainnya&rating=5&buka=besok&cukup=1&urutan=terbaik'),
    );
    expect(filter).toEqual(FILTER_KOSONG);
    expect(alamatCari(filter)).toBe('/cari');
    expect(alamatCari({ ...FILTER_KOSONG, aspek: 'jam_operasional', urutan: 'terbaik' })).toBe(
      '/cari?aspek=jam_operasional',
    );
    expect(alamatCari({ ...FILTER_KOSONG, q: '  kantor pos ', urutan: 'ulasan' })).toBe(
      '/cari?q=kantor+pos&urutan=ulasan',
    );
  });

  it('urutan menyesuaikan ada/tidaknya aspek; cukup hanya berlaku dengan aspek', () => {
    expect(rapikanFilter({ urutan: 'terburuk' }).urutan).toBe('rating');
    expect(rapikanFilter({ aspek: 'fasilitas_parkir', urutan: 'ulasan' }).urutan).toBe('terbaik');
    expect(rapikanFilter({ cukup: true }).cukup).toBe(false);
    expect(rapikanFilter({ q: 'x'.repeat(150) }).q).toHaveLength(100);
  });

  it('chip filter aktif, jumlahnya, dan menghapus satu chip', () => {
    const filter = rapikanFilter({
      q: 'pos',
      kecamatan: 15,
      aspek: 'waktu_tunggu_antrean',
      rating: 3,
      buka: 'sekarang',
      cukup: true,
    });
    expect(chipFilter(filter).map((c) => c.label)).toEqual([
      'Kec. Tembalang',
      'Waktu tunggu & antrean · Terbaik',
      '★ 3 ke atas',
      'Buka sekarang',
      'Cukup data',
    ]);
    expect(jumlahFilterAktif(filter)).toBe(5);
    const tanpaAspek = hapusFilter(filter, 'aspek');
    expect(tanpaAspek).toMatchObject({ aspek: null, cukup: false, urutan: 'rating', q: 'pos' });
  });
});

describe('cari dan saring', () => {
  it('teks: tidak peka huruf besar/kecil, di nama/alamat/kecamatan, semua kata harus ada', () => {
    expect(cocokTeks(KANTOR[0], 'BANYUMANIK')).toBe(true);
    expect(cocokTeks(KANTOR[0], 'setiabudi')).toBe(true);
    expect(cocokTeks(KANTOR[1], 'tembalang ngesrep')).toBe(true);
    expect(cocokTeks(KANTOR[1], 'tembalang pemuda')).toBe(false);
    expect(cocokTeks(KANTOR[2], '')).toBe(true);
  });

  it('kecamatan, rating minimal, dan cukup data', () => {
    expect(id(saringKantor(KANTOR, { kecamatan: 15 }))).toEqual([2]);
    expect(id(saringKantor(KANTOR, { rating: 4 }))).toEqual([1, 4]);
    expect(id(saringKantor(KANTOR, { aspek: 'pelayanan_petugas_staf', cukup: true }))).toEqual([
      1, 2,
    ]);
  });

  it('jam buka: sekarang dan hari tertentu; jam tidak diketahui tidak ikut', () => {
    expect(id(saringKantor(KANTOR, { buka: 'sekarang' }, { sekarang: SENIN_PAGI }))).toEqual([
      1, 2, 4,
    ]);
    expect(id(saringKantor(KANTOR, { buka: 'sekarang' }, { sekarang: MINGGU_PAGI }))).toEqual([2]);
    expect(id(saringKantor(KANTOR, { buka: 'minggu' }))).toEqual([2]);
  });
});

describe('urutan', () => {
  it('aspek: Terbaik/Terburuk menurut skor_urut; "Data kurang" tetap di bawah', () => {
    const f = { aspek: 'pelayanan_petugas_staf' };
    expect(id(urutkanKantor(KANTOR, { ...f, urutan: 'terbaik' }))).toEqual([1, 2, 4, 3]);
    expect(id(urutkanKantor(KANTOR, { ...f, urutan: 'terburuk' }))).toEqual([2, 1, 4, 3]);
  });

  it('tanpa aspek: rating tertinggi (tanpa rating di bawah) dan ulasan terbanyak', () => {
    expect(id(urutkanKantor(KANTOR, { urutan: 'rating' }))).toEqual([1, 4, 2, 3]);
    expect(id(urutkanKantor(KANTOR, { urutan: 'ulasan' }))).toEqual([2, 1, 4, 3]);
  });

  it('terdekat dari titik tengah kecamatan tersimpan; tanpa koordinat di bawah', () => {
    const asal = { lat: -6.98, lng: 110.41 };
    expect(id(urutkanKantor(KANTOR, { urutan: 'terdekat' }, { asal }))).toEqual([4, 2, 1, 3]);
    expect(id(urutkanKantor(KANTOR, { urutan: 'terdekat' }))).toEqual([1, 4, 2, 3]);
  });

  it('cariKantor = saring lalu urut', () => {
    expect(id(cariKantor(KANTOR, { q: 'kantor pos', rating: 3, urutan: 'ulasan' }))).toEqual([
      2, 1, 4,
    ]);
  });
});

describe('kalimat di atas daftar hasil', () => {
  it('jumlah, kecamatan, dan urutan yang berlaku', () => {
    expect(kalimatHasil(12, { kecamatan: 15, aspek: 'waktu_tunggu_antrean' })).toBe(
      '12 kantor pos di Kec. Tembalang, urut skor waktu tunggu terbaik',
    );
    expect(kalimatHasil(3, { aspek: 'fasilitas_parkir', urutan: 'terburuk' })).toBe(
      '3 kantor pos, urut skor parkir terburuk',
    );
    expect(kalimatHasil(1200, { urutan: 'ulasan' })).toBe(
      '1.200 kantor pos, urut ulasan terbanyak',
    );
    expect(kalimatHasil(5, { urutan: 'terdekat' }, { namaAsal: 'Tembalang' })).toBe(
      '5 kantor pos, urut terdekat dari Kec. Tembalang',
    );
    expect(kalimatHasil(5, { urutan: 'terdekat' })).toBe('5 kantor pos, urut rating tertinggi');
  });
});

describe('saran saat mengetik', () => {
  it('kecamatan dulu, lalu kantor pos; awalan didahulukan; maks. 5', () => {
    expect(saranCari(KANTOR, 'temba')).toEqual([
      { jenis: 'kecamatan', id: 15, label: 'Kec. Tembalang' },
      { jenis: 'kantor', id: 2, label: 'Kantor Pos Tembalang', keterangan: 'Kec. Tembalang' },
    ]);
    const banyak = saranCari(KANTOR, 'semarang');
    expect(banyak.length).toBeLessThanOrEqual(5);
    expect(banyak.filter((s) => s.jenis === 'kecamatan')).toHaveLength(2);
    expect(saranCari(KANTOR, '   ')).toEqual([]);
  });
});

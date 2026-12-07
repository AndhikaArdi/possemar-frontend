import { ASPEK, cariAspek } from '@data/aspek';
import { BATAS } from '@data/batas';
import { KECAMATAN, cariKecamatan } from '@data/kecamatan';
import { angka } from './format';
import { bukaPadaHari, sedangBuka } from './statusBuka';

// Pencarian, saringan, dan urutan dihitung di frontend dari GET /kantor-pos/ringkasan

export const HARI_BUKA = Object.freeze([
  'senin',
  'selasa',
  'rabu',
  'kamis',
  'jumat',
  'sabtu',
  'minggu',
]);
export const URUTAN_ASPEK = Object.freeze(['terbaik', 'terburuk']);
export const URUTAN_UMUM = Object.freeze(['rating', 'ulasan', 'terdekat']);

export const FILTER_KOSONG = Object.freeze({
  q: '',
  kecamatan: null,
  aspek: null,
  rating: null,
  buka: null,
  cukup: false,
  urutan: 'rating',
});

const LABEL_URUTAN = {
  terbaik: 'Terbaik',
  terburuk: 'Terburuk',
  rating: 'Rating tertinggi',
  ulasan: 'Ulasan terbanyak',
  terdekat: 'Terdekat dari lokasi tersimpan',
};

const LABEL_HARI = {
  senin: 'Senin',
  selasa: 'Selasa',
  rabu: 'Rabu',
  kamis: 'Kamis',
  jumat: 'Jumat',
  sabtu: 'Sabtu',
  minggu: 'Minggu',
};

export const labelUrutan = (urutan) => LABEL_URUTAN[urutan] ?? urutan;
export const labelBuka = (buka) =>
  buka === 'sekarang' ? 'Buka sekarang' : `Buka hari ${LABEL_HARI[buka]}`;
export const labelRating = (rating) => `★ ${rating} ke atas`;

// Pilihan kontrol filter (dipakai panel filter dan baris pil Hasil Pencarian)
export const PILIHAN_WILAYAH = [
  { nilai: '', label: 'Semua kecamatan' },
  ...KECAMATAN.map((k) => ({ nilai: String(k.id), label: `Kec. ${k.nama}` })),
];
export const PILIHAN_RATING = [
  { nilai: '', label: 'Semua' },
  { nilai: '3', label: labelRating(3) },
  { nilai: '4', label: labelRating(4) },
];
export const PILIHAN_BUKA = [
  { nilai: '', label: 'Kapan saja' },
  ...['sekarang', ...HARI_BUKA].map((b) => ({ nilai: b, label: labelBuka(b) })),
];
export const PILIHAN_URUT_ASPEK = URUTAN_ASPEK.map((u) => ({ nilai: u, label: labelUrutan(u) }));

// Alasan "Terdekat" tidak bisa dipilih; null = bisa
export const alasanTerdekat = (login, adaLokasi) => {
  if (!login) return 'perlu masuk';
  if (!adaLokasi) return 'simpan lokasi dulu';
  return null;
};

// Nilai yang tidak sah dibuang; urutan disesuaikan dengan ada/tidaknya aspek
export const rapikanFilter = (filter) => {
  const f = { ...FILTER_KOSONG, ...filter };
  const aspek = cariAspek(f.aspek)?.kode ?? null;
  const daftarUrutan = aspek ? URUTAN_ASPEK : URUTAN_UMUM;
  return {
    q: String(f.q ?? '')
      .trim()
      .slice(0, BATAS.teksCari.maks),
    kecamatan: cariKecamatan(f.kecamatan)?.id ?? null,
    aspek,
    rating: [3, 4].includes(Number(f.rating)) ? Number(f.rating) : null,
    buka: f.buka === 'sekarang' || HARI_BUKA.includes(f.buka) ? f.buka : null,
    cukup: Boolean(aspek && f.cukup),
    urutan: daftarUrutan.includes(f.urutan) ? f.urutan : daftarUrutan[0],
  };
};

export const bacaParamCari = (params) =>
  rapikanFilter({
    q: params.get('q') ?? '',
    kecamatan: params.get('kecamatan'),
    aspek: params.get('aspek'),
    rating: params.get('rating'),
    buka: params.get('buka'),
    cukup: params.get('cukup') === '1',
    urutan: params.get('urutan'),
  });

// Urutan parameter mengikuti /cari?q=&kecamatan=&aspek=&rating=&buka=&cukup=&urutan=
// Nilai bawaan tidak ditulis
export const alamatCari = (filter) => {
  const f = rapikanFilter(filter);
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.kecamatan) p.set('kecamatan', String(f.kecamatan));
  if (f.aspek) p.set('aspek', f.aspek);
  if (f.rating) p.set('rating', String(f.rating));
  if (f.buka) p.set('buka', f.buka);
  if (f.cukup) p.set('cukup', '1');
  if (f.urutan !== (f.aspek ? 'terbaik' : 'rating')) p.set('urutan', f.urutan);
  const teks = p.toString();
  return teks ? `/cari?${teks}` : '/cari';
};

// Chip filter aktif (tanpa teks cari); `kunci` dipakai hapusFilter
export const chipFilter = (filter) => {
  const f = rapikanFilter(filter);
  return [
    f.kecamatan && { kunci: 'kecamatan', label: `Kec. ${cariKecamatan(f.kecamatan).nama}` },
    f.aspek && {
      kunci: 'aspek',
      label: `${cariAspek(f.aspek).label} · ${labelUrutan(f.urutan)}`,
    },
    f.rating && { kunci: 'rating', label: labelRating(f.rating) },
    f.buka && { kunci: 'buka', label: labelBuka(f.buka) },
    f.cukup && { kunci: 'cukup', label: 'Cukup data' },
  ].filter(Boolean);
};

export const jumlahFilterAktif = (filter) => chipFilter(filter).length;

export const hapusFilter = (filter, kunci) =>
  rapikanFilter({
    ...filter,
    [kunci]: FILTER_KOSONG[kunci],
    ...(kunci === 'aspek' && { cukup: false }),
  });

// Huruf kecil, tanpa tanda diakritik, spasi dirapatkan
const normal = (teks) =>
  String(teks ?? '')
    .toLocaleLowerCase('id')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const namaKecamatan = (kantor) => cariKecamatan(kantor.kecamatan_id)?.nama ?? '';

// Semua kata harus ada di nama, alamat, atau nama kecamatan
export const cocokTeks = (kantor, q) => {
  const kata = normal(q).split(' ').filter(Boolean);
  if (kata.length === 0) return true;
  const isi = normal(`${kantor.nama} ${kantor.alamat ?? ''} ${namaKecamatan(kantor)}`);
  return kata.every((k) => isi.includes(k));
};

const skorDari = (kantor, aspek) => kantor.aspek?.find((a) => a.aspek === aspek) ?? null;

const cocokBuka = (kantor, buka, sekarang) => {
  if (!buka) return true;
  if (!kantor.jam_operasional) return false;
  return buka === 'sekarang'
    ? sedangBuka(kantor.jam_operasional, sekarang)
    : bukaPadaHari(kantor.jam_operasional, buka);
};

export const saringKantor = (daftar, filter, { sekarang = new Date() } = {}) => {
  const f = rapikanFilter(filter);
  return daftar.filter(
    (k) =>
      cocokTeks(k, f.q) &&
      (f.kecamatan === null || k.kecamatan_id === f.kecamatan) &&
      (f.rating === null || (k.rating_rata ?? 0) >= f.rating) &&
      (!f.cukup || (skorDari(k, f.aspek)?.skor ?? null) !== null) &&
      cocokBuka(k, f.buka, sekarang),
  );
};

const RADIUS_BUMI_KM = 6371;

export const jarakKm = (a, b) => {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * RADIUS_BUMI_KM * Math.asin(Math.sqrt(h));
};

// Kantor pos tanpa koordinat tidak diberi pin (bukan di titik 0,0)
export const adaKoordinat = (k) => Number.isFinite(k.lat) && Number.isFinite(k.lng);
const urutNama = (a, b) => a.nama.localeCompare(b.nama, 'id') || a.id - b.id;
const turun = (nilai) => (a, b) => (nilai(b) ?? -Infinity) - (nilai(a) ?? -Infinity);

// "Data kurang" selalu di bawah apa pun arahnya, diurut menurut jumlah ulasan aspek
const urutAspek = (aspek, arah) => (a, b) => {
  const sa = skorDari(a, aspek);
  const sb = skorDari(b, aspek);
  const kurangA = (sa?.skor ?? null) === null;
  const kurangB = (sb?.skor ?? null) === null;
  if (kurangA !== kurangB) return kurangA ? 1 : -1;
  if (kurangA) return (sb?.jumlah ?? 0) - (sa?.jumlah ?? 0) || urutNama(a, b);
  const selisih = (sb.skor_urut ?? sb.skor) - (sa.skor_urut ?? sa.skor);
  return (arah === 'terbaik' ? selisih : -selisih) || urutNama(a, b);
};

// asal = {lat, lng} titik tengah kecamatan tersimpan; tanpa asal, Terdekat = Rating tertinggi
export const urutkanKantor = (daftar, filter, { asal = null } = {}) => {
  const f = rapikanFilter(filter);
  const salinan = [...daftar];
  if (f.aspek) return salinan.sort(urutAspek(f.aspek, f.urutan));
  if (f.urutan === 'ulasan') {
    return salinan.sort(
      (a, b) =>
        b.jumlah_ulasan - a.jumlah_ulasan || turun((k) => k.rating_rata)(a, b) || urutNama(a, b),
    );
  }
  if (f.urutan === 'terdekat' && asal) {
    return salinan.sort((a, b) => {
      if (adaKoordinat(a) !== adaKoordinat(b)) return adaKoordinat(a) ? -1 : 1;
      if (!adaKoordinat(a)) return urutNama(a, b);
      return jarakKm(asal, a) - jarakKm(asal, b) || urutNama(a, b);
    });
  }
  return salinan.sort(
    (a, b) =>
      turun((k) => k.rating_rata)(a, b) || b.jumlah_ulasan - a.jumlah_ulasan || urutNama(a, b),
  );
};

export const cariKantor = (daftar, filter, konteks = {}) =>
  urutkanKantor(saringKantor(daftar, filter, konteks), filter, konteks);

// Saran saat mengetik: kecamatan yang cocok (maks. 2) lalu kantor pos, total maks. `maks`.
// Nama yang diawali teks cari didahulukan.
export const saranCari = (daftar, q, maks = 5) => {
  const n = normal(q);
  if (!n) return [];
  const awalan = (nama) => (normal(nama).startsWith(n) ? 0 : 1);

  const kecamatan = KECAMATAN.filter((k) => normal(k.nama).includes(n))
    .sort((a, b) => awalan(a.nama) - awalan(b.nama) || a.nama.localeCompare(b.nama, 'id'))
    .slice(0, 2)
    .map((k) => ({ jenis: 'kecamatan', id: k.id, label: `Kec. ${k.nama}` }));

  const kantor = daftar
    .filter((k) => cocokTeks(k, q))
    .sort((a, b) => awalan(a.nama) - awalan(b.nama) || urutNama(a, b))
    .slice(0, maks - kecamatan.length)
    .map((k) => ({
      jenis: 'kantor',
      id: k.id,
      label: k.nama,
      keterangan: namaKecamatan(k) ? `Kec. ${namaKecamatan(k)}` : null,
    }));

  return [...kecamatan, ...kantor];
};

export const PILIHAN_ASPEK = Object.freeze(ASPEK.map((a) => ({ nilai: a.kode, label: a.label })));
export const PILIHAN_ASPEK_SEMUA = [{ nilai: '', label: 'Semua aspek' }, ...PILIHAN_ASPEK];

// Kalimat di atas daftar hasil, mis. "12 kantor pos di Kec. Tembalang, urut skor waktu tunggu terbaik"
export const kalimatHasil = (jumlah, filter, { namaAsal = null } = {}) => {
  const f = rapikanFilter(filter);
  const di = f.kecamatan ? ` di Kec. ${cariKecamatan(f.kecamatan).nama}` : '';
  let urut = 'urut rating tertinggi';
  if (f.aspek) urut = `urut skor ${cariAspek(f.aspek).labelPendek.toLowerCase()} ${f.urutan}`;
  else if (f.urutan === 'ulasan') urut = 'urut ulasan terbanyak';
  else if (f.urutan === 'terdekat' && namaAsal) urut = `urut terdekat dari Kec. ${namaAsal}`;
  return `${angka(jumlah)} kantor pos${di}, ${urut}`;
};

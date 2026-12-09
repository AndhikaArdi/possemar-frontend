import { indeksWarnaAvatar, inisial } from '@helpers/avatar';
import { cariKecamatan } from '@data/kecamatan';
import { ringkasRating, skorAspek, ulasanKantor } from './db';

export const PREFIX_API = '/api/v1';

const fotoInisial = (nama, idWarna) => ({
  jenis: 'inisial',
  url: null,
  url_kecil: null,
  inisial: inisial(nama),
  indeks_warna: indeksWarnaAvatar(idWarna),
});

// 2.1 Foto orang
export const bentukFotoPengguna = (p) => {
  if (!p.foto_versi && p.foto_google) {
    const url = `${PREFIX_API}/foto-profil/${p.id}?v=google`;
    return {
      jenis: 'google',
      url,
      url_kecil: url,
      inisial: inisial(p.nama_tampilan),
      indeks_warna: indeksWarnaAvatar(p.id),
    };
  }
  if (!p.foto_versi) return fotoInisial(p.nama_tampilan, p.id);
  const url = `${PREFIX_API}/foto-profil/${p.id}?v=${p.foto_versi}`;
  return {
    jenis: 'unggahan',
    url,
    url_kecil: `${url}&ukuran=kecil`,
    inisial: inisial(p.nama_tampilan),
    indeks_warna: indeksWarnaAvatar(p.id),
  };
};

// 2.2 Foto ulasan web
const bentukFotoUlasan = (idFoto) => ({
  id: idFoto,
  url: `${PREFIX_API}/foto/${idFoto}`,
  url_kecil: `${PREFIX_API}/foto/${idFoto}?ukuran=kecil`,
});

// 2.6 Ulasan
export const bentukUlasan = (db, u, penggunaId = null, { disorot = false } = {}) => {
  const kantor = db.kantor.find((k) => k.id === u.kantor_id);
  const penulisWeb = u.pengguna_id ? db.pengguna.find((p) => p.id === u.pengguna_id) : null;
  const milikSaya = penggunaId !== null && u.pengguna_id === penggunaId;
  return {
    id: u.id,
    sumber: u.sumber,
    kantor: { id: kantor.id, nama: kantor.nama },
    penulis: penulisWeb
      ? { nama: penulisWeb.nama_tampilan, foto: bentukFotoPengguna(penulisWeb) }
      : {
          nama: u.nama_penulis ?? 'Pengguna Google',
          foto: fotoInisial(u.nama_penulis ?? 'Pengguna Google', u.id),
        },
    rating: u.rating ?? null,
    teks: u.teks ?? null,
    tanggal_ulasan: u.tanggal_ulasan,
    foto: u.foto.map(bentukFotoUlasan),
    jumlah_membantu: u.membantu.size,
    saya: {
      milik_saya: milikSaya,
      membantu: penggunaId !== null && u.membantu.has(penggunaId),
    },
    disembunyikan:
      milikSaya && u.disembunyikan_admin_pada
        ? {
            alasan: u.alasan_disembunyikan,
            menunggu_tinjauan: Boolean(u.diedit_setelah_disembunyikan_pada),
          }
        : null,
    disorot,
  };
};

// Statistik ringkas satu kantor pos (dipakai beberapa bentuk)
export const statistikKantor = (db, kantorId) => {
  const daftar = ulasanKantor(db, kantorId);
  return { ...ringkasRating(daftar), aspek: skorAspek(db, daftar) };
};

const tanpaSkorUrut = ({ aspek, skor, jumlah }) => ({ aspek, skor, jumlah });

export const bentukKartuLokasi = (db, k, { aspek = null, statistik } = {}) => {
  const st = statistik ?? statistikKantor(db, k.id);
  const pilihan = aspek ? st.aspek.find((a) => a.aspek === aspek) : null;
  return {
    id: k.id,
    nama: k.nama,
    alamat: k.alamat ?? null,
    kecamatan_id: k.kecamatan_id ?? null,
    foto_url: k.foto_url,
    rating_rata: st.rating_rata,
    jumlah_ulasan: st.jumlah_ulasan,
    skor_aspek: pilihan ? tanpaSkorUrut(pilihan) : null,
  };
};

export const bentukSkorAspek = (daftar) => daftar.map(tanpaSkorUrut);

// 2.7 Pengguna
export const bentukPengguna = (db, p) => {
  const kec = p.lokasi_kecamatan_id ? cariKecamatan(p.lokasi_kecamatan_id) : null;
  return {
    id: p.id,
    nama_tampilan: p.nama_tampilan,
    email: p.email,
    foto: bentukFotoPengguna(p),
    jumlah_ulasan: db.ulasan.filter((u) => u.sumber === 'web' && u.pengguna_id === p.id).length,
    punya_kata_sandi: Boolean(p.kata_sandi),
    google_terhubung: Boolean(p.google),
    lokasi_tersimpan: kec ? { kecamatan_id: kec.id, nama: kec.nama } : null,
    dibuat_pada: p.dibuat_pada,
  };
};

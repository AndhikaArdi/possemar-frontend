import { useId, useRef, useState } from 'react';
import Ikon from '@components/Ikon';
import { BATAS_FOTO } from '@data/batas';
import { kecilkanFoto, lepasPratinjau } from '@helpers/kompresGambar';
import { periksaFoto } from '@helpers/validasi';

// item foto: {kunci, id (foto lama) | berkas (foto baru, sudah dikecilkan), pratinjau}
let urutan = 0;
const kunciBaru = () => {
  urutan += 1;
  return `baru-${urutan}`;
};

// Pilih foto → dicek (jenis, 10 MB, maks. 5) → dikecilkan di browser → pratinjau 72 px.
// nonaktif: kuota foto server penuh
const UnggahFoto = ({ foto, onUbah, galat, onGalat, onSibuk, nonaktif = false }) => {
  const input = useRef(null);
  const idGalat = useId();
  const [memproses, setMemproses] = useState(false);
  const sisa = BATAS_FOTO.jumlahPerUlasan - foto.length;

  const pilih = async (e) => {
    const berkas = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (berkas.length === 0) return;
    const pesan = berkas.some((b) => !BATAS_FOTO.jenis.includes(b.type))
      ? 'Foto harus JPEG, PNG, atau WebP.'
      : periksaFoto(berkas, foto.length);
    if (pesan) {
      onGalat(pesan);
      return;
    }
    onGalat(null);
    setMemproses(true);
    onSibuk(true);
    try {
      const kecil = await Promise.all(berkas.map((b) => kecilkanFoto(b)));
      onUbah([
        ...foto,
        ...kecil.map((b) => ({ kunci: kunciBaru(), berkas: b, pratinjau: URL.createObjectURL(b) })),
      ]);
    } catch {
      onGalat('Foto belum bisa diproses. Coba foto lain.');
    } finally {
      setMemproses(false);
      onSibuk(false);
    }
  };

  const hapus = (item) => {
    lepasPratinjau([item]);
    onUbah(foto.filter((f) => f !== item));
  };

  return (
    <div className="flex flex-col gap-2">
      {foto.length > 0 && (
        <ul aria-label="Foto yang akan dikirim" className="flex flex-wrap gap-2">
          {foto.map((f, i) => (
            <li key={f.kunci} className="relative size-[72px]">
              <img
                src={f.pratinjau}
                alt={`Foto ${i + 1}`}
                className="size-full rounded-isian bg-pengganti object-cover"
              />
              <button
                type="button"
                onClick={() => hapus(f)}
                aria-label={`Hapus foto ${i + 1}`}
                className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full border border-garis bg-putih text-teks shadow-kartu hover:bg-gading"
              >
                <Ikon nama="tutup" ukuran={14} tebal={2.4} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={nonaktif || memproses || sisa <= 0}
          aria-describedby={galat ? idGalat : undefined}
          className="inline-flex min-h-10 items-center rounded-full border border-garis-isian bg-gading px-4 text-14 font-semibold hover:bg-chip-aktif disabled:cursor-not-allowed disabled:text-teks-2 disabled:hover:bg-gading"
        >
          + Tambah foto (maks. {BATAS_FOTO.jumlahPerUlasan})
        </button>
        <span role="status" className="text-13 text-teks-2">
          {memproses ? 'Mengecilkan foto…' : `${foto.length}/${BATAS_FOTO.jumlahPerUlasan} foto`}
        </span>
        <input
          ref={input}
          type="file"
          accept={BATAS_FOTO.jenis.join(',')}
          multiple
          onChange={pilih}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
        />
      </div>
      {nonaktif && (
        <p className="rounded-isian border border-kuning-teks/30 bg-kuning px-3 py-2 text-13 text-kuning-teks">
          Unggah foto sedang dinonaktifkan sementara. Ulasan bisa dikirim tanpa foto.
        </p>
      )}
      {galat && (
        <p id={idGalat} className="text-13 font-semibold text-bahaya">
          {galat}
        </p>
      )}
    </div>
  );
};

export default UnggahFoto;

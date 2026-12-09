import { useState } from 'react';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { BATAS_FOTO_PROFIL } from '@data/batas';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import {
  areaPotong,
  batasiPosisi,
  fotoPotongan,
  posisiSetelahZoom,
  posisiTengah,
  skalaTampil,
} from '@helpers/potongPersegi';
import { useUnggahFotoProfil } from '@hooks/data/saya';

const BINGKAI = 264;
const LANGKAH_PANAH = 12;
const PANAH = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

const pesanSimpan = (galat) => {
  if (galat?.kode === 'KUOTA_FOTO_PENUH') return 'Unggah foto sedang dinonaktifkan sementara.';
  return galat?.kode ? pesanGalat(galat) : 'Foto gagal diproses. Coba berkas lain.';
};

// Gambar yang sama dengan bingkai, diperkecil ke `ukuranPx` (pratinjau navbar dan profil)
const Pratinjau = ({ url, ukuran, posisi, skala, ukuranPx, label }) => {
  const k = ukuranPx / BINGKAI;
  return (
    <figure className="flex flex-col items-center gap-1.5">
      <span
        className="relative block shrink-0 overflow-hidden rounded-full bg-pengganti"
        style={{ width: ukuranPx, height: ukuranPx }}
      >
        <img
          src={url}
          alt=""
          className="absolute max-w-none"
          style={{
            left: posisi.x * k,
            top: posisi.y * k,
            width: ukuran.lebar * skala * k,
            height: ukuran.tinggi * skala * k,
          }}
        />
      </span>
      <figcaption className="text-12 text-teks-2">{label}</figcaption>
    </figure>
  );
};

// Potong persegi: seret atau tombol panah untuk menggeser, penggeser untuk memperbesar.
// url: object URL berkas (dibuat dan dilepas pemanggil)
const PotongFoto = ({ berkas, url, onTutup }) => {
  const unggah = useUnggahFotoProfil();
  const [ukuran, setUkuran] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [posisi, setPosisi] = useState({ x: 0, y: 0 });
  const [tarik, setTarik] = useState(null);
  const [memotong, setMemotong] = useState(false);
  const [galat, setGalat] = useState(null);
  const skala = ukuran ? skalaTampil(ukuran, BINGKAI, zoom) : 1;
  const memproses = memotong || unggah.isPending;

  const muat = (e) => {
    const baru = { lebar: e.currentTarget.naturalWidth, tinggi: e.currentTarget.naturalHeight };
    setUkuran(baru);
    setPosisi(posisiTengah(baru, BINGKAI));
  };
  const geser = (x, y) => setPosisi(batasiPosisi({ x, y }, ukuran, BINGKAI, zoom));
  const ubahZoom = (nilai) => {
    setPosisi(posisiSetelahZoom(posisi, ukuran, BINGKAI, zoom, nilai));
    setZoom(nilai);
  };

  const tombol = (e) => {
    const arah = PANAH[e.key];
    if (!arah || !ukuran) return;
    e.preventDefault();
    geser(posisi.x + arah[0] * LANGKAH_PANAH, posisi.y + arah[1] * LANGKAH_PANAH);
  };
  const mulaiTarik = (e) => {
    if (!ukuran) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setTarik({ px: e.clientX, py: e.clientY, x: posisi.x, y: posisi.y });
  };
  const gerakTarik = (e) => {
    if (tarik) geser(tarik.x + e.clientX - tarik.px, tarik.y + e.clientY - tarik.py);
  };

  const simpan = async () => {
    setGalat(null);
    setMemotong(true);
    try {
      const foto = await fotoPotongan(berkas, areaPotong(posisi, ukuran, BINGKAI, zoom));
      setMemotong(false);
      await unggah.mutateAsync(foto);
      beritahu.berhasil('Foto profil disimpan.');
      onTutup();
    } catch (g) {
      setMemotong(false);
      setGalat(pesanSimpan(g));
    }
  };

  return (
    <Modal terbuka judul="Potong foto" onTutup={onTutup} tutupSaatKlikLuar={!memproses}>
      <p className="text-14 text-teks-2">
        Geser foto (seret, atau tombol panah) dan perbesar sampai wajah pas di lingkaran.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-5">
        <div
          role="group"
          tabIndex={0}
          aria-label="Area potong foto. Tombol panah menggeser foto."
          onKeyDown={tombol}
          onPointerDown={mulaiTarik}
          onPointerMove={gerakTarik}
          onPointerUp={() => setTarik(null)}
          onPointerCancel={() => setTarik(null)}
          className={`relative shrink-0 touch-none overflow-hidden rounded-isian bg-gelap select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sogan ${tarik ? 'cursor-grabbing' : 'cursor-grab'}`}
          style={{ width: BINGKAI, height: BINGKAI }}
        >
          <img
            src={url}
            alt=""
            draggable={false}
            onLoad={muat}
            onError={() => setGalat('Foto tidak bisa dibaca. Coba berkas lain.')}
            className="pointer-events-none absolute max-w-none"
            style={
              ukuran
                ? {
                    left: posisi.x,
                    top: posisi.y,
                    width: ukuran.lebar * skala,
                    height: ukuran.tinggi * skala,
                  }
                : { visibility: 'hidden' }
            }
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_999px_var(--color-overlay)] ring-2 ring-putih"
          />
        </div>
        {ukuran && (
          <div className="flex items-end gap-4" aria-label="Pratinjau" role="group">
            <Pratinjau
              url={url}
              ukuran={ukuran}
              posisi={posisi}
              skala={skala}
              ukuranPx={88}
              label="Profil"
            />
            <Pratinjau
              url={url}
              ukuran={ukuran}
              posisi={posisi}
              skala={skala}
              ukuranPx={36}
              label="Navbar"
            />
          </div>
        )}
      </div>

      <label className="flex flex-col gap-1.5 text-13 font-bold">
        Perbesar
        <input
          type="range"
          min={1}
          max={BATAS_FOTO_PROFIL.zoomMaks}
          step={0.05}
          value={zoom}
          disabled={!ukuran}
          onChange={(e) => ubahZoom(Number(e.target.value))}
          className="accent-sogan"
        />
      </label>

      {galat && (
        <p role="alert" className="text-14 font-semibold text-bahaya">
          {galat}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2.5">
        <Tombol varian="sekunder" onClick={onTutup} disabled={memproses}>
          Batal
        </Tombol>
        <Tombol onClick={simpan} memproses={memproses} disabled={!ukuran}>
          Simpan
        </Tombol>
      </div>
    </Modal>
  );
};

export default PotongFoto;

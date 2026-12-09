import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Tombol from '@components/Tombol';
import { kunciQuery } from '@apis/kunciQuery';
import { BATAS } from '@data/batas';
import { alamatFoto } from '@helpers/avatar';
import { pesanTerlaluSering } from '@helpers/batasFrekuensi';
import { lepasPratinjau } from '@helpers/kompresGambar';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import { galatIsianServer, periksaIsian, periksaRating, periksaTeks } from '@helpers/validasi';
import { useKirimUlasan, useUbahUlasan } from '@hooks/data/ulasan';
import PilihBintang from './PilihBintang';
import UnggahFoto from './UnggahFoto';

const fotoLama = (ulasan) =>
  (ulasan?.foto ?? [])
    .filter((f) => f.id !== null && f.id !== undefined)
    .map((f) => ({ kunci: `lama-${f.id}`, id: f.id, pratinjau: alamatFoto(f.url_kecil ?? f.url) }));

const ATURAN = {
  rating: periksaRating,
  teks: (t) => periksaTeks(t, BATAS.teksUlasan),
};

// Form tulis ulasan (ulasan = null) atau ubah ulasan sendiri. Galat server tampil di form.
const FormUlasan = ({ kantorId, ulasan = null, onSelesai, onBatal }) => {
  const queryClient = useQueryClient();
  const edit = ulasan !== null;
  const kirim = useKirimUlasan();
  const ubah = useUbahUlasan();
  const mutasi = edit ? ubah : kirim;
  const [rating, setRating] = useState(ulasan?.rating ?? null);
  const [teks, setTeks] = useState(ulasan?.teks ?? '');
  const [foto, setFoto] = useState(() => fotoLama(ulasan));
  const [galat, setGalat] = useState({});
  const [galatUmum, setGalatUmum] = useState(null);
  const [sudahAda, setSudahAda] = useState(false);
  const [kuotaPenuh, setKuotaPenuh] = useState(false);
  const [mengecilkan, setMengecilkan] = useState(false);
  const refFoto = useRef(foto);

  // Pratinjau foto baru dilepas saat form ditutup
  useEffect(() => {
    refFoto.current = foto;
  }, [foto]);
  useEffect(() => {
    const terakhir = refFoto;
    return () => lepasPratinjau(terakhir.current);
  }, []);

  const tanganiGalat = (g) => {
    if (g?.kode === 'SUDAH_ADA') {
      setSudahAda(true);
      return;
    }
    if (g?.kode === 'KUOTA_FOTO_PENUH') {
      lepasPratinjau(foto);
      setFoto(foto.filter((f) => !f.berkas));
      setKuotaPenuh(true);
      return;
    }
    if (g?.kode === 'VALIDASI_GAGAL') {
      setGalat(galatIsianServer(g));
      return;
    }
    if (g?.kode === 'TERLALU_SERING' && !edit) {
      setGalatUmum(pesanTerlaluSering('ulasanBaru'));
      return;
    }
    if (g?.kode === 'BERKAS_TERLALU_BESAR' || g?.kode === 'JENIS_BERKAS_DITOLAK') {
      setGalat({ foto: g.pesan });
      return;
    }
    setGalatUmum(pesanGalat(g));
  };

  const simpan = async (e) => {
    e.preventDefault();
    const hasil = periksaIsian({ rating, teks }, ATURAN);
    setGalat(hasil.galat);
    setGalatUmum(null);
    setSudahAda(false);
    if (!hasil.sah) return;

    const baru = foto.filter((f) => f.berkas).map((f) => f.berkas);
    const tetap = new Set(foto.filter((f) => f.id).map((f) => f.id));
    try {
      if (edit) {
        await ubah.mutateAsync({
          id: ulasan.id,
          rating,
          teks: teks.trim(),
          foto: baru,
          foto_hapus: fotoLama(ulasan)
            .map((f) => f.id)
            .filter((id) => !tetap.has(id)),
        });
      } else {
        await kirim.mutateAsync({ kantorId, rating, teks: teks.trim(), foto: baru });
      }
      beritahu.berhasil(edit ? 'Ulasan disimpan.' : 'Ulasan terkirim.');
      onSelesai?.();
    } catch (g) {
      tanganiGalat(g);
    }
  };

  const jumlahHuruf = Array.from(teks).length;

  return (
    <form
      noValidate
      onSubmit={simpan}
      aria-labelledby="judul-form-ulasan"
      className="flex flex-col gap-4 rounded-kartu border border-garis bg-putih p-5"
    >
      <h3 id="judul-form-ulasan" className="text-16 font-extrabold">
        {edit ? 'Ubah ulasanmu' : 'Tulis ulasan'}
      </h3>
      <PilihBintang nilai={rating} onUbah={setRating} galat={galat.rating} />
      <IsianTeks
        multiBaris
        label="Ulasan (boleh kosong)"
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
        galat={galat.teks}
        keterangan={`${jumlahHuruf}/${BATAS.teksUlasan.maks} karakter`}
        rows={5}
      />
      <UnggahFoto
        foto={foto}
        onUbah={setFoto}
        galat={galat.foto}
        onGalat={(pesan) => setGalat((g) => ({ ...g, foto: pesan ?? undefined }))}
        onSibuk={setMengecilkan}
        nonaktif={kuotaPenuh}
      />

      {sudahAda && (
        <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-14">
          <span className="font-semibold text-bahaya">Kamu sudah punya ulasan di sini.</span>
          <Tombol
            varian="teks"
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: kunciQuery.publik.kantor(kantorId) })
            }
          >
            Tampilkan ulasanmu
          </Tombol>
        </div>
      )}
      {galatUmum && (
        <p role="alert" className="text-14 font-semibold text-bahaya">
          {galatUmum}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2.5">
        {edit && (
          <Tombol varian="sekunder" onClick={onBatal} disabled={mutasi.isPending}>
            Batal
          </Tombol>
        )}
        <Tombol type="submit" memproses={mutasi.isPending} disabled={mengecilkan}>
          {edit ? 'Simpan' : 'Kirim'}
        </Tombol>
      </div>
    </form>
  );
};

export default FormUlasan;

import { useId, useRef, useState } from 'react';
import FotoOrang from '@components/FotoOrang';
import Tombol from '@components/Tombol';
import { BATAS_FOTO } from '@data/batas';
import { urlFoto } from '@helpers/avatar';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import { useHapusFotoProfil } from '@hooks/data/saya';
import PotongFoto from './PotongFoto';

const KETERANGAN = {
  unggahan: 'Foto unggahanmu (dipakai di navbar dan ulasan).',
  google: 'Foto dari akun Google. Unggah foto sendiri untuk menggantinya.',
  inisial: 'Belum ada foto; inisial nama dipakai.',
};

const periksaBerkas = (berkas) => {
  if (!BATAS_FOTO.jenis.includes(berkas.type)) return 'Foto harus JPEG, PNG, atau WebP.';
  if (berkas.size > BATAS_FOTO.ukuranAsliByte) return 'Ukuran foto maksimal 10 MB.';
  return null;
};

// Foto profil: unggah dari berkas (tanpa kamera) → potong persegi → simpan; hapus foto
const FotoProfil = ({ pengguna }) => {
  const input = useRef(null);
  const idGalat = useId();
  const hapus = useHapusFotoProfil();
  const [dipilih, setDipilih] = useState(null);
  const [galat, setGalat] = useState(null);
  const jenis = pengguna.foto?.jenis ?? 'inisial';

  const pilih = (e) => {
    const berkas = e.target.files?.[0];
    e.target.value = '';
    if (!berkas) return;
    const pesan = periksaBerkas(berkas);
    setGalat(pesan);
    if (!pesan) setDipilih({ berkas, url: URL.createObjectURL(berkas) });
  };
  const tutup = () => {
    URL.revokeObjectURL(dipilih.url);
    setDipilih(null);
  };
  const hapusFoto = async () => {
    const ya = await konfirmasi({
      judul: 'Hapus foto profil?',
      teks: pengguna.google_terhubung
        ? 'Foto diganti foto akun Google, atau inisial nama bila tidak ada.'
        : 'Foto diganti inisial nama.',
      ya: 'Hapus',
      bahaya: true,
    });
    if (!ya) return;
    hapus.mutate(undefined, { onSuccess: () => beritahu.berhasil('Foto profil dihapus.') });
  };

  return (
    <div className="flex flex-wrap items-center gap-[18px]">
      <FotoOrang
        src={urlFoto(pengguna.foto)}
        nama={pengguna.nama_tampilan}
        id={pengguna.id}
        ukuran={88}
        label="Foto profil"
      />
      <div className="flex flex-col gap-2">
        <h2 className="text-15 font-bold">Foto profil</h2>
        <p className="text-13 text-teks-2">{KETERANGAN[jenis] ?? KETERANGAN.inisial}</p>
        <div className="flex flex-wrap gap-2">
          <Tombol
            ukuran="kecil"
            className="min-h-11 px-4 text-14"
            onClick={() => input.current?.click()}
            aria-describedby={galat ? idGalat : undefined}
          >
            {jenis === 'unggahan' ? 'Ganti foto' : 'Unggah foto'}
          </Tombol>
          {jenis === 'unggahan' && (
            <Tombol
              varian="sekunder"
              ukuran="kecil"
              className="min-h-11 px-4 text-14"
              onClick={hapusFoto}
              memproses={hapus.isPending}
            >
              Hapus foto
            </Tombol>
          )}
          <input
            ref={input}
            type="file"
            accept={BATAS_FOTO.jenis.join(',')}
            onChange={pilih}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            data-testid="pilih-foto-profil"
          />
        </div>
        <p className="text-12 text-teks-2">
          Dari berkas: JPEG, PNG, atau WebP, maks. 10 MB. Foto dipotong persegi sebelum disimpan.
        </p>
        {galat && (
          <p id={idGalat} role="alert" className="text-13 font-semibold text-bahaya">
            {galat}
          </p>
        )}
      </div>
      {dipilih && <PotongFoto berkas={dipilih.berkas} url={dipilih.url} onTutup={tutup} />}
    </div>
  );
};

export default FotoProfil;

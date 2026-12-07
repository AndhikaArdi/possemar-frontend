import { useEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router';
import KartuUlasan from '@components/KartuUlasan';
import Tombol from '@components/Tombol';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import { useHapusUlasan } from '@hooks/data/ulasan';
import FormUlasan from './FormUlasan';

// Bagian atas Bagian Ulasan: form tulis ulasan, atau "Ulasanmu" (Edit/Hapus) bila user sudah
// punya ulasan di kantor pos ini. ?tulis=1 membuka form (mode edit bila sudah punya ulasan).
const TulisUlasan = ({ kantor, login }) => {
  const { pathname, search } = useLocation();
  const [params, setParams] = useSearchParams();
  const [mengedit, setMengedit] = useState(false);
  const [batalTulis, setBatalTulis] = useState(false);
  const hapus = useHapusUlasan();
  const sudahGulir = useRef(false);
  const ulasanSaya = kantor.saya?.ulasan_saya ?? null;
  const tulis = params.get('tulis') === '1';
  const modeEdit = ulasanSaya !== null && (mengedit || (tulis && !batalTulis));

  useEffect(() => {
    if (!tulis || sudahGulir.current) return;
    sudahGulir.current = true;
    const tujuan = document.getElementById('form-ulasan');
    const tenang = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    tujuan?.scrollIntoView({ block: 'start', behavior: tenang ? 'auto' : 'smooth' });
    tujuan?.focus({ preventScroll: true });
  }, [tulis]);

  const lepasTulis = () => {
    if (!tulis) return;
    setParams(
      (p) => {
        p.delete('tulis');
        return p;
      },
      { replace: true },
    );
  };
  const selesai = () => {
    setMengedit(false);
    setBatalTulis(true);
    lepasTulis();
  };

  const hapusUlasan = async () => {
    const ya = await konfirmasi({
      judul: 'Hapus ulasan ini?',
      teks: 'Ulasan beserta fotonya dihapus dan tidak bisa dikembalikan.',
      ya: 'Hapus',
      bahaya: true,
    });
    if (!ya) return;
    hapus.mutate(ulasanSaya.id, { onSuccess: () => beritahu.berhasil('Ulasan dihapus.') });
  };

  let isi;
  if (!login) {
    // SEMENTARA: diganti gerbang login (form diburamkan + pesan)
    const asal = `${pathname}${search}`;
    isi = (
      <div className="flex flex-col items-start gap-3 rounded-kartu border border-garis bg-gading p-5">
        <h3 className="text-16 font-extrabold">Tulis ulasan</h3>
        <p className="text-15 font-bold">Masuk untuk menulis rating dan ulasan.</p>
        <Tombol ke={`/masuk?kembali=${encodeURIComponent(asal)}`}>Masuk / Daftar</Tombol>
      </div>
    );
  } else if (ulasanSaya && !modeEdit) {
    isi = (
      <div className="flex flex-col gap-3 rounded-kartu border border-garis bg-putih p-5">
        <h3 className="text-16 font-extrabold">Ulasanmu</h3>
        <KartuUlasan varian="lengkap" ulasan={ulasanSaya} />
        <div className="flex flex-wrap gap-2.5">
          <Tombol varian="sekunder" onClick={() => setMengedit(true)}>
            Edit
          </Tombol>
          <Tombol varian="teks" onClick={hapusUlasan} memproses={hapus.isPending}>
            Hapus
          </Tombol>
        </div>
      </div>
    );
  } else {
    isi = (
      <FormUlasan
        key={modeEdit ? `edit-${ulasanSaya.id}` : 'baru'}
        kantorId={kantor.id}
        ulasan={modeEdit ? ulasanSaya : null}
        onSelesai={selesai}
        onBatal={selesai}
      />
    );
  }

  return (
    <div id="form-ulasan" tabIndex={-1} className="scroll-mt-24 focus:outline-none">
      {isi}
    </div>
  );
};

export default TulisUlasan;

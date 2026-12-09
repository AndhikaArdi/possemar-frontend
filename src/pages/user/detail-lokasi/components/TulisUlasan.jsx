import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import GerbangLogin from '@components/GerbangLogin';
import KartuUlasan from '@components/KartuUlasan';
import Tombol from '@components/Tombol';
import { BATAS_FOTO } from '@data/batas';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import { useHapusUlasan } from '@hooks/data/ulasan';
import FormUlasan from './FormUlasan';

// Tampilan form kosong di balik gerbang login tamu (bukan form sungguhan)
const FormKosong = () => (
  <div className="flex flex-col gap-3">
    <span className="text-13 font-bold">Rating</span>
    <span className="text-28 leading-none tracking-[4px] text-garis-isian">★★★★★</span>
    <span className="text-13 font-bold">Ulasan (boleh kosong)</span>
    <span className="block min-h-28 rounded-isian border border-garis-isian bg-putih" />
    <span className="inline-flex min-h-10 items-center self-start rounded-full border border-garis-isian bg-gading px-4 text-14 font-semibold">
      + Tambah foto (maks. {BATAS_FOTO.jumlahPerUlasan})
    </span>
    <span className="inline-flex min-h-11 items-center self-end rounded-full bg-sogan px-5 text-15 font-bold text-putih">
      Kirim
    </span>
  </div>
);

// Bagian atas Bagian Ulasan: form tulis ulasan, atau "Ulasanmu" (Edit/Hapus) bila user sudah
// punya ulasan di kantor pos ini. ?tulis=1 membuka form (mode edit bila sudah punya ulasan).
const TulisUlasan = ({ kantor, login }) => {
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
    isi = (
      <div className="flex flex-col gap-4 rounded-kartu border border-garis bg-putih p-5">
        <h3 className="text-16 font-extrabold">Tulis ulasan</h3>
        <GerbangLogin pesan="Masuk untuk menulis rating dan ulasan.">
          <FormKosong />
        </GerbangLogin>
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

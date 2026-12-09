import { useId, useState } from 'react';
import Tombol from '@components/Tombol';
import TombolGoogle from '@components/TombolGoogle';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import { useHubungkanGoogle } from '@hooks/data/saya';
import { useSesiUserStore } from '@stores/sesiUser';
import DialogHapusAkun from './components/DialogHapusAkun';
import FormUbahSandi from './components/FormUbahSandi';

const KotakAkun = ({ judul, keterangan, aksi, bahaya = false, children }) => {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className={`flex flex-wrap items-center justify-between gap-3 rounded-kartu border bg-putih p-5 ${bahaya ? 'border-bahaya-garis' : 'border-garis'}`}
    >
      <div className="min-w-0 flex-[1_1_240px]">
        <h2 id={id} className={`font-bold ${bahaya ? 'text-bahaya' : ''}`}>
          {judul}
        </h2>
        <p className="text-13 leading-normal text-teks-2">{keterangan}</p>
      </div>
      {aksi}
      {children}
    </section>
  );
};

const PESAN_GOOGLE = { SUDAH_ADA: 'Akun Google ini sudah dipakai akun PosSemar lain.' };

const HubungkanGoogle = () => {
  const hubungkan = useHubungkanGoogle();
  const [galat, setGalat] = useState(null);
  const kirim = (idToken) => {
    setGalat(null);
    hubungkan.mutate(
      { id_token: idToken },
      {
        onSuccess: () => beritahu.berhasil('Google terhubung.'),
        onError: (g) => setGalat(PESAN_GOOGLE[g?.kode] ?? pesanGalat(g)),
      },
    );
  };
  return (
    <>
      <div className="w-full sm:w-auto">
        <TombolGoogle jenis="hubungkan" onToken={kirim} memproses={hubungkan.isPending} />
      </div>
      {galat && (
        <p role="alert" className="w-full text-14 font-semibold text-bahaya">
          {galat}
        </p>
      )}
    </>
  );
};

// Menu Akun & keamanan: ubah kata sandi, hubungkan Google, hapus akun
const AkunKeamanan = () => {
  const pengguna = useSesiUserStore((s) => s.pengguna);
  const [ubahSandi, setUbahSandi] = useState(false);
  const [hapus, setHapus] = useState(false);
  if (!pengguna) return null;

  return (
    <section aria-labelledby="judul-akun" className="flex max-w-[640px] flex-col gap-4">
      <h1 id="judul-akun" className="mb-1 text-28 font-extrabold">
        Akun &amp; keamanan
      </h1>

      <KotakAkun
        judul="Ubah kata sandi"
        keterangan={
          pengguna.punya_kata_sandi
            ? 'Sesi di perangkat lain berakhir setelah kata sandi diubah.'
            : 'Akunmu masuk dengan Google, tanpa kata sandi.'
        }
        aksi={
          pengguna.punya_kata_sandi && !ubahSandi ? (
            <Tombol varian="sekunder" onClick={() => setUbahSandi(true)}>
              Ubah
            </Tombol>
          ) : null
        }
      >
        {ubahSandi && (
          <FormUbahSandi email={pengguna.email} onSelesai={() => setUbahSandi(false)} />
        )}
      </KotakAkun>

      <KotakAkun
        judul="Hubungkan Google"
        keterangan={
          pengguna.google_terhubung
            ? '✓ Google terhubung. Kamu bisa masuk dengan Google.'
            : 'Agar bisa masuk dengan Google juga.'
        }
      >
        {!pengguna.google_terhubung && <HubungkanGoogle />}
      </KotakAkun>

      <KotakAkun
        bahaya
        judul="Hapus akun"
        keterangan='Semua ulasan, foto, tanda "membantu", dan favoritmu ikut terhapus. Tidak bisa dibatalkan.'
        aksi={
          <Tombol varian="bahaya" onClick={() => setHapus(true)}>
            Hapus akun…
          </Tombol>
        }
      />

      {hapus && <DialogHapusAkun pengguna={pengguna} onTutup={() => setHapus(false)} />}
    </section>
  );
};

export default AkunKeamanan;

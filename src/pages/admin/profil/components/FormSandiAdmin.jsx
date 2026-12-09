import { useId, useState } from 'react';
import IsianSandi from '@components/IsianSandi';
import IsianTeks from '@components/IsianTeks';
import Tombol from '@components/Tombol';
import { BATAS } from '@data/batas';
import { pesanGalat } from '@helpers/notifikasi';
import {
  galatIsianServer,
  periksaIsian,
  periksaKataSandi,
  periksaUlangiKataSandi,
} from '@helpers/validasi';
import { useGantiKataSandiAdmin } from '@hooks/data/admin/akun';

const KOSONG = { kata_sandi_lama: '', kata_sandi_baru: '', ulang: '' };

const ATURAN = {
  kata_sandi_lama: (nilai) => (nilai ? null : 'Wajib diisi.'),
  kata_sandi_baru: (nilai, semua) =>
    periksaKataSandi(nilai, 'admin') ??
    (nilai === semua.kata_sandi_lama
      ? 'Kata sandi baru harus berbeda dari kata sandi saat ini.'
      : null),
  ulang: (nilai, semua) => periksaUlangiKataSandi(nilai, semua.kata_sandi_baru),
};

const syaratSandi = ({ kata_sandi_lama: lama, kata_sandi_baru: baru, ulang }) => [
  {
    kunci: 'panjang',
    teks: `Minimal ${BATAS.kataSandiAdmin.min} karakter`,
    ok: baru.length >= BATAS.kataSandiAdmin.min,
  },
  { kunci: 'beda', teks: 'Berbeda dari kata sandi saat ini', ok: baru !== '' && baru !== lama },
  { kunci: 'sama', teks: 'Kedua isian sama', ok: ulang !== '' && ulang === baru },
];

// Ganti kata sandi admin (A-05). Berhasil → token baru disimpan store; sesi perangkat lain
// berakhir. onBerhasil dipanggil setelah sesi dibaca ulang.
const FormSandiAdmin = ({ onBerhasil }) => {
  const ganti = useGantiKataSandiAdmin();
  const idBaru = useId();
  const idSyarat = useId();
  const [isian, setIsian] = useState(KOSONG);
  const [galat, setGalat] = useState({});
  const [galatUmum, setGalatUmum] = useState(null);

  const ubah = (nama) => (e) => {
    const nilai = e.target.value;
    setIsian((i) => ({ ...i, [nama]: nilai }));
    setGalat((g) => ({ ...g, [nama]: undefined }));
  };

  const kirim = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setGalatUmum(null);
    const hasil = periksaIsian(isian, ATURAN);
    setGalat(hasil.galat);
    if (!hasil.sah) {
      form.elements.namedItem(Object.keys(hasil.galat)[0])?.focus();
      return;
    }
    try {
      await ganti.mutateAsync({
        kata_sandi_lama: isian.kata_sandi_lama,
        kata_sandi_baru: isian.kata_sandi_baru,
      });
      setIsian(KOSONG);
      onBerhasil();
    } catch (g) {
      if (g?.kode === 'KREDENSIAL_SALAH') {
        setGalat({ kata_sandi_lama: 'Kata sandi saat ini salah.' });
        form.elements.namedItem('kata_sandi_lama')?.focus();
      } else if (g?.kode === 'VALIDASI_GAGAL') {
        setGalat(galatIsianServer(g));
      } else {
        setGalatUmum(pesanGalat(g));
      }
    }
  };

  const idGalatBaru = galat.kata_sandi_baru ? `${idBaru}-galat` : null;

  return (
    <section
      aria-labelledby="judul-ganti-sandi"
      className="flex flex-col gap-3.5 rounded-kotak border border-garis bg-putih p-[22px]"
    >
      <h2 id="judul-ganti-sandi" className="text-18 font-extrabold">
        Ganti kata sandi
      </h2>
      <form
        noValidate
        onSubmit={kirim}
        aria-label="Ganti kata sandi"
        className="flex flex-col gap-3.5"
      >
        <IsianSandi
          name="kata_sandi_lama"
          label="Kata sandi saat ini"
          autoComplete="current-password"
          value={isian.kata_sandi_lama}
          onChange={ubah('kata_sandi_lama')}
          galat={galat.kata_sandi_lama}
        />
        <IsianSandi
          id={idBaru}
          name="kata_sandi_baru"
          label="Kata sandi baru"
          autoComplete="new-password"
          value={isian.kata_sandi_baru}
          onChange={ubah('kata_sandi_baru')}
          galat={galat.kata_sandi_baru}
          aria-describedby={[idSyarat, idGalatBaru].filter(Boolean).join(' ')}
        />
        <IsianTeks
          name="ulang"
          label="Ulangi kata sandi baru"
          type="password"
          autoComplete="new-password"
          value={isian.ulang}
          onChange={ubah('ulang')}
          galat={galat.ulang}
        />
        <ul id={idSyarat} className="relative flex flex-col gap-1 text-13">
          {syaratSandi(isian).map((s) => (
            <li key={s.kunci} className={s.ok ? 'text-info-teks-2' : 'text-teks-2'}>
              <span aria-hidden="true">{s.ok ? '✓' : '○'} </span>
              <span>{s.teks}</span>
              <span className="sr-only">{s.ok ? ' (terpenuhi)' : ' (belum)'}</span>
            </li>
          ))}
        </ul>
        <p className="text-12 text-teks-2">
          Setelah diganti, semua sesi di perangkat lain berakhir. Perangkat ini tetap masuk dengan
          token baru.
        </p>
        {galatUmum && (
          <p role="alert" className="text-14 font-semibold text-bahaya">
            {galatUmum}
          </p>
        )}
        <div>
          <Tombol type="submit" memproses={ganti.isPending}>
            Ganti kata sandi
          </Tombol>
        </div>
      </form>
    </section>
  );
};

export default FormSandiAdmin;

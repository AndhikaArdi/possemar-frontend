import { useId, useRef, useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { KODE_ALASAN_LAINNYA } from '@data/alasanSembunyikan';
import { BATAS } from '@data/batas';
import { pesanGalat } from '@helpers/notifikasi';
import { galatIsianServer, periksaTeks } from '@helpers/validasi';

// Dialog alasan sembunyikan (KA9), dipakai Jelajah Ulasan, Moderasi, dan Kantor Pos & Target.
// pilihan = ALASAN_SEMBUNYIKAN_ULASAN / _KANTOR; penjelasan = teks atau elemen (mis. daftar
// akibat). Alasan wajib; keterangan ≤ 300 karakter, wajib bila "Lainnya". onKirim({alasan, keterangan?}) mengembalikan Promise: berhasil → induk menutup
// dialog; galat → ditulis di dialog. Klik ganda tidak mengirim dua kali (penjaga `sedang`).
const DialogAlasanSembunyikan = ({
  judul,
  penjelasan,
  pilihan,
  labelKirim = 'Sembunyikan',
  onBatal,
  onKirim,
}) => {
  const [alasan, setAlasan] = useState(null);
  const [keterangan, setKeterangan] = useState('');
  const [galat, setGalat] = useState({});
  const [galatUmum, setGalatUmum] = useState(null);
  const [memproses, setMemproses] = useState(false);
  const sedang = useRef(false);
  const nama = useId();
  const idGalatAlasan = `${nama}-galat`;
  const wajibKet = alasan === KODE_ALASAN_LAINNYA;

  const kirim = async (e) => {
    e.preventDefault();
    if (sedang.current) return;
    const baru = {
      alasan: alasan ? undefined : 'Pilih alasan.',
      keterangan:
        periksaTeks(keterangan, { ...BATAS.keteranganAlasan, wajib: wajibKet }) ?? undefined,
    };
    setGalat(baru);
    setGalatUmum(null);
    if (baru.alasan || baru.keterangan) return;

    sedang.current = true;
    setMemproses(true);
    const ket = keterangan.trim();
    try {
      await onKirim({ alasan, ...(ket ? { keterangan: ket } : {}) });
    } catch (g) {
      if (g?.kode === 'VALIDASI_GAGAL') {
        const dariServer = galatIsianServer(g);
        setGalat({ alasan: dariServer.alasan, keterangan: dariServer.keterangan });
      } else {
        setGalatUmum(pesanGalat(g));
      }
    } finally {
      sedang.current = false;
      setMemproses(false);
    }
  };

  return (
    <Modal terbuka onTutup={onBatal} judul={judul}>
      <form noValidate onSubmit={kirim} className="flex flex-col gap-4">
        {typeof penjelasan === 'string' ? (
          <p className="text-13 leading-normal text-teks-2">{penjelasan}</p>
        ) : (
          penjelasan
        )}
        <fieldset
          aria-describedby={galat.alasan ? idGalatAlasan : undefined}
          className="flex flex-col gap-1.5"
        >
          <legend className="mb-1 text-12 font-bold text-teks-2">Alasan (wajib)</legend>
          {pilihan.map((p) => (
            <label key={p.kode} className="flex min-h-8 cursor-pointer items-center gap-2 text-14">
              <input
                type="radio"
                name={nama}
                value={p.kode}
                checked={alasan === p.kode}
                onChange={() => setAlasan(p.kode)}
                className="size-4 accent-sogan"
              />
              {p.label}
            </label>
          ))}
          {galat.alasan && (
            <p id={idGalatAlasan} className="text-13 font-semibold text-bahaya">
              {galat.alasan}
            </p>
          )}
        </fieldset>
        <IsianTeks
          multiBaris
          rows={3}
          label={wajibKet ? 'Keterangan' : 'Keterangan (boleh kosong)'}
          wajib={wajibKet}
          value={keterangan}
          onChange={(e) => setKeterangan(e.target.value)}
          galat={galat.keterangan}
          keterangan={`${Array.from(keterangan).length}/${BATAS.keteranganAlasan.maks} karakter`}
        />
        {galatUmum && (
          <p role="alert" className="text-14 font-semibold text-bahaya">
            {galatUmum}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Tombol varian="sekunder" onClick={onBatal} disabled={memproses}>
            Batal
          </Tombol>
          <Tombol type="submit" varian="bahaya" memproses={memproses}>
            {labelKirim}
          </Tombol>
        </div>
      </form>
    </Modal>
  );
};

export default DialogAlasanSembunyikan;

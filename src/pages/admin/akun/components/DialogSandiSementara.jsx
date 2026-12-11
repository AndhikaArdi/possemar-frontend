import { useRef, useState } from 'react';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { pilihIsi, salinTeks } from '@helpers/salin';

// Kata sandi sementara (fitur_admin_akun.md 5): ditampilkan sekali. Dialog baru bisa ditutup
// setelah "Sudah saya catat" dicentang; induk lalu menghapus nilainya dari state.
const DialogSandiSementara = ({ nama, nilai, onTutup }) => {
  const [dicatat, setDicatat] = useState(false);
  const [salin, setSalin] = useState(null);
  const refNilai = useRef(null);

  const tanganiSalin = async () => {
    const ok = await salinTeks(nilai);
    if (!ok) pilihIsi(refNilai.current);
    setSalin(ok ? 'Tersalin.' : 'Browser menolak menyalin; teks sudah dipilih, tekan Ctrl+C.');
  };

  return (
    <Modal
      terbuka
      onTutup={() => dicatat && onTutup()}
      judul={`Kata sandi sementara untuk ${nama}`}
      tutupSaatKlikLuar={false}
    >
      <div className="flex flex-wrap items-center gap-3">
        <output
          ref={refNilai}
          aria-label="Kata sandi sementara"
          className="rounded-isian border border-garis bg-gading px-4 py-2.5 font-mono text-20 font-bold tracking-wider"
        >
          {nilai}
        </output>
        <Tombol varian="sekunder" onClick={tanganiSalin}>
          Salin
        </Tombol>
        {salin && (
          <span role="status" className="text-13 text-teks-2">
            {salin}
          </span>
        )}
      </div>
      <p
        role="note"
        className="rounded-isian border border-kuning-garis bg-kuning px-3.5 py-3 text-13 leading-normal text-kuning-teks"
      >
        <strong>Hanya ditampilkan sekali.</strong> Sampaikan sendiri ke orangnya lewat jalur aman;
        web tidak mengirim email. Kata sandi ini tidak dicatat di log.
      </p>
      <label className="flex items-center gap-2 text-14">
        <input
          type="checkbox"
          checked={dicatat}
          onChange={(e) => setDicatat(e.target.checked)}
          className="size-4 accent-sogan"
        />
        Sudah saya catat
      </label>
      <div className="flex justify-end">
        <Tombol onClick={onTutup} disabled={!dicatat}>
          Tutup
        </Tombol>
      </div>
    </Modal>
  );
};

export default DialogSandiSementara;

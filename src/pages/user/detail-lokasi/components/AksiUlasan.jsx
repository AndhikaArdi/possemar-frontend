import { useState } from 'react';
import { angka } from '@helpers/format';
import { useMembantu } from '@hooks/data/ulasan';
import DialogLaporkan from './DialogLaporkan';

// Membantu dan Laporkan (login, bukan ulasan sendiri). Setelah terkirim, Laporkan menjadi
// "Dilaporkan" sampai daftar dimuat ulang.
const AksiUlasan = ({ ulasan }) => {
  const membantu = useMembantu();
  const [melapor, setMelapor] = useState(false);
  const [dilaporkan, setDilaporkan] = useState(false);
  const aktif = ulasan.saya.membantu;
  return (
    <div className="flex flex-wrap gap-2 text-13">
      <button
        type="button"
        aria-pressed={aktif}
        aria-busy={membantu.isPending || undefined}
        onClick={() => {
          if (!membantu.isPending) membantu.mutate({ id: ulasan.id, aktif: !aktif });
        }}
        className={`inline-flex min-h-9 items-center rounded-full border px-3 font-semibold ${aktif ? 'border-sogan bg-chip-aktif text-sogan-tua' : 'border-garis-isian bg-putih text-teks-2 hover:bg-gading'}`}
      >
        Membantu ({angka(ulasan.jumlah_membantu)})
      </button>
      <button
        type="button"
        onClick={() => setMelapor(true)}
        disabled={dilaporkan}
        className="inline-flex min-h-9 items-center rounded-full px-3 font-semibold text-teks-2 hover:bg-gading hover:text-teks disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-teks-2"
      >
        {dilaporkan ? 'Dilaporkan' : 'Laporkan'}
      </button>
      {melapor && (
        <DialogLaporkan
          mode="ulasan"
          sasaran={{ id: ulasan.id, nama: ulasan.penulis.nama }}
          onTutup={() => setMelapor(false)}
          onTerkirim={() => setDilaporkan(true)}
        />
      )}
    </div>
  );
};

export default AksiUlasan;

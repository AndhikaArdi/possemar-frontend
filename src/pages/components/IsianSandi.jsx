import { useState } from 'react';
import Ikon from '@components/Ikon';
import IsianTeks from '@components/IsianTeks';

// Isian kata sandi dengan tombol tampilkan/sembunyikan
const IsianSandi = (props) => {
  const [lihat, setLihat] = useState(false);
  return (
    <IsianTeks
      {...props}
      type={lihat ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      akhiran={
        <button
          type="button"
          onClick={() => setLihat((v) => !v)}
          aria-label={lihat ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
          className="flex size-9 items-center justify-center rounded-tombol text-teks-2 hover:bg-gading hover:text-teks"
        >
          <Ikon nama={lihat ? 'sembunyi' : 'tampil'} ukuran={20} />
        </button>
      }
    />
  );
};

export default IsianSandi;

import { teksPerubahan } from '@helpers/angkaAdmin';

const WARNA = {
  baik: 'text-data-positif',
  buruk: 'text-peringatan-teks-2',
  tetap: 'text-teks-2',
  netral: 'text-teks-2',
};

// "▲ 3 poin (memburuk)". Warna tidak berdiri sendiri: simbol + kata arah ikut tampil bila
// tampilArah, dan pembaca layar mendengar kalimat lengkap. Tanpa perubahan → tidak dirender.
const TeksPerubahan = ({ perubahan, jenis, akhiran, tampilArah = false, className = '' }) => {
  const p = teksPerubahan(perubahan, jenis);
  if (!p) return null;
  const kataArah = tampilArah && (p.arah === 'baik' || p.arah === 'buruk');
  return (
    <span className={`relative font-bold tabular-nums ${WARNA[p.arah]} ${className}`}>
      <span aria-hidden="true">
        {p.simbol && `${p.simbol} `}
        {p.teks}
        {kataArah && ` (${p.arah === 'baik' ? 'membaik' : 'memburuk'})`}
        {akhiran && ` ${akhiran}`}
      </span>
      <span className="sr-only">
        {p.labelAksesibel}
        {akhiran && ` ${akhiran}`}
      </span>
    </span>
  );
};

export default TeksPerubahan;

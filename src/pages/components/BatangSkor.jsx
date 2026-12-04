import { warnaSkor } from '@helpers/warnaSkor';

const Batang = ({ skor, kosong, warna }) => (
  <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-garis-pemisah">
    <span
      data-testid="isi-batang"
      data-warna={warna}
      className="block h-full"
      style={{
        width: kosong ? '0%' : `${Math.max(0, Math.min(100, skor))}%`,
        backgroundColor: `var(--color-${warna})`,
      }}
    />
  </span>
);

// sebaris: label | batang | angka dalam satu baris (panel Peta Wilayah)
const BatangSkor = ({
  label,
  skor,
  keterangan,
  netral = false,
  sebaris = false,
  teksKosong = '—',
}) => {
  const kosong = skor === null || skor === undefined;
  const warna = netral ? (kosong ? 'garis-tombol' : 'sogan') : warnaSkor(skor);

  if (sebaris) {
    return (
      <div className="grid grid-cols-[132px_1fr_auto] items-center gap-2.5 text-13">
        <span>{label}</span>
        <Batang skor={skor} kosong={kosong} warna={warna} />
        <span className={`min-w-[52px] text-right font-bold ${kosong ? 'text-teks-2' : ''}`}>
          {kosong ? teksKosong : skor}
        </span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-2 text-14">
        <span className="font-semibold">{label}</span>
        <span className={`font-extrabold ${kosong ? 'text-teks-2' : ''}`}>
          {kosong ? teksKosong : skor}
        </span>
      </div>
      <Batang skor={skor} kosong={kosong} warna={warna} />
      {keterangan && <span className="text-12 text-teks-2">{keterangan}</span>}
    </div>
  );
};

export default BatangSkor;

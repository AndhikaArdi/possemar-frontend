import { warnaSkor } from '@helpers/warnaSkor';

const BatangSkor = ({ label, skor, keterangan, netral = false, teksKosong = '—' }) => {
  const kosong = skor === null || skor === undefined;
  const warna = netral ? (kosong ? 'garis-tombol' : 'sogan') : warnaSkor(skor);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between gap-2 text-14">
        <span className="font-semibold">{label}</span>
        <span className={`font-extrabold ${kosong ? 'text-teks-2' : ''}`}>
          {kosong ? teksKosong : skor}
        </span>
      </div>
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
      {keterangan && <span className="text-12 text-teks-2">{keterangan}</span>}
    </div>
  );
};

export default BatangSkor;

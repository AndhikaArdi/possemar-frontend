// Kotak angka kartu kemajuan (Perbarui Data dan Update Analisis): label, angka besar, batang
// kemajuan bila `persen` diisi, dan keterangan kecil
const KotakKemajuan = ({ label, nilai, persen, warnaBatang = 'bg-data-positif', keterangan }) => (
  <div className="flex min-w-0 flex-col gap-1 rounded-isian border border-garis bg-gading px-4 py-3.5">
    <p className="text-13 text-teks-2">{label}</p>
    <p className="text-[26px] leading-tight font-extrabold tracking-tight tabular-nums">{nilai}</p>
    {persen !== undefined && (
      <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-garis-pemisah">
        <span
          className={`block h-full rounded-full ${warnaBatang}`}
          style={{ width: `${Math.min(100, Math.max(0, persen))}%` }}
        />
      </span>
    )}
    {keterangan && <p className="text-12 text-teks-2">{keterangan}</p>}
  </div>
);

export default KotakKemajuan;

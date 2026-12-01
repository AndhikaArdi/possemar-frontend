const BadgeJumlah = ({ jumlah, label }) => {
  if (!jumlah || jumlah < 1) return null;
  const teks = jumlah > 9 ? '9+' : String(jumlah);
  return (
    <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-badge px-1.5 text-11 leading-none font-extrabold text-putih">
      {teks}
      {label && <span className="sr-only"> {label}</span>}
    </span>
  );
};

export default BadgeJumlah;

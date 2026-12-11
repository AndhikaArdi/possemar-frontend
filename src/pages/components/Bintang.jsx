const FORMAT_RATING = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const FORMAT_JUMLAH = new Intl.NumberFormat('id-ID');

// ukuran 'kecil' untuk baris keterangan yang rapat (kartu ulasan admin)
const Bintang = ({ nilai, jumlah, ringkas = false, ukuran = 'sedang' }) => {
  if (ringkas) {
    return (
      <span className="inline-flex items-center gap-1 text-13">
        <span aria-hidden="true" className="text-bintang">
          ★
        </span>
        <span className="sr-only">Rating </span>
        <span className="font-bold text-teks">{FORMAT_RATING.format(nilai)}</span>
        <span className="sr-only"> dari 5</span>
        {jumlah !== undefined && (
          <span className="text-teks-2">
            ({FORMAT_JUMLAH.format(jumlah)}
            <span className="sr-only"> ulasan</span>)
          </span>
        )}
      </span>
    );
  }

  const penuh = Math.max(0, Math.min(5, Math.round(nilai)));
  return (
    <span
      role="img"
      aria-label={`Rating ${penuh} dari 5`}
      className={`text-bintang ${ukuran === 'kecil' ? 'text-12 tracking-[1px]' : 'text-15 tracking-[2px]'}`}
    >
      {'★'.repeat(penuh)}
      {'☆'.repeat(5 - penuh)}
    </span>
  );
};

export default Bintang;

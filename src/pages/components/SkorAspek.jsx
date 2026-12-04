// awalan: nama aspek pendek di depan angka, mis. "Waktu tunggu 90"
const SkorAspek = ({ skor, ringkas = false, awalan = null }) => {
  if (skor === null || skor === undefined) {
    return (
      <span className="inline-flex items-center rounded-lencana border-2 border-dashed border-garis-kurang bg-garis-pemisah px-2 py-0.5 text-13 font-bold text-teks-isi">
        Data kurang
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-lencana border-2 border-dashed border-emas bg-skor px-2 py-0.5 text-13 font-extrabold text-skor-teks">
      {awalan ? `${awalan} ${skor}` : ringkas ? skor : `Skor aspek ${skor}`}
    </span>
  );
};

export default SkorAspek;

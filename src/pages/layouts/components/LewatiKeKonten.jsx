// Tombol, bukan tautan #konten: tanda # dipakai rute
const lewati = () => document.getElementById('konten')?.focus();

const LewatiKeKonten = () => (
  <button
    type="button"
    onClick={lewati}
    className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-tombol focus:bg-putih focus:px-4 focus:py-2 focus:font-bold focus:shadow-menu"
  >
    Lewati ke konten
  </button>
);

export default LewatiKeKonten;

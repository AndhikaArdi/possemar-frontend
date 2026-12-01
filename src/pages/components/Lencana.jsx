const WARNA = {
  abu: 'bg-garis-pemisah text-teks-isi',
  biru: 'bg-info text-info-teks-2',
  kuning: 'bg-kuning text-kuning-teks',
  oranye: 'bg-peringatan text-peringatan-teks-2',
  gelap: 'bg-gelap text-putih',
};

const BENTUK = {
  pil: 'rounded-full px-2 py-0.5',
  kotak: 'rounded-label px-2 py-1',
};

const Lencana = ({ warna = 'abu', bentuk = 'pil', children }) => (
  <span
    className={`inline-flex items-center gap-1 text-12 font-bold whitespace-nowrap ${WARNA[warna]} ${BENTUK[bentuk]}`}
  >
    {children}
  </span>
);

export default Lencana;

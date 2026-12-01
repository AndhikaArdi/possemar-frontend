import Tombol from './Tombol';

const KARTU = 'rounded-kartu border border-garis bg-putih admin:rounded-kotak';

const Lingkaran = () => (
  <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40" className="animate-putar">
    <circle cx="20" cy="20" r="16" className="fill-none stroke-kerangka-2" strokeWidth="5" />
    <path
      d="M20 4a16 16 0 0 1 16 16"
      className="fill-none stroke-sogan"
      strokeWidth="5"
      strokeLinecap="round"
    />
  </svg>
);

const IkonKosong = () => (
  <svg aria-hidden="true" width="64" height="48" viewBox="0 0 64 48">
    <rect
      x="3"
      y="5"
      width="58"
      height="38"
      rx="6"
      className="fill-terpilih stroke-teks-2"
      strokeWidth="2.5"
    />
    <path
      d="M5 8l27 19 27-19"
      className="fill-none stroke-teks-2"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  </svg>
);

const Kerangka = ({ baris }) => (
  <div className="flex flex-col gap-3">
    <span className="sr-only" role="status">
      Memuat…
    </span>
    <div aria-hidden="true" className="flex flex-col gap-3">
      <div className="h-6 w-2/5 animate-kedip rounded-tombol bg-kerangka" />
      {Array.from({ length: baris }, (_, i) => (
        <div
          key={i}
          className={`h-3.5 animate-kedip rounded-lencana bg-kerangka-2 ${i % 3 === 2 ? 'w-3/5' : 'w-full'}`}
        />
      ))}
    </div>
  </div>
);

const KeadaanMuat = ({ jenis, judul, pesan, onCobaLagi, aksi, baris = 3 }) => {
  if (jenis === 'memuat') return <Kerangka baris={baris} />;

  if (jenis === 'disiapkan') {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`${KARTU} flex items-center gap-[18px] px-6 py-5 shadow-kartu`}
      >
        <Lingkaran />
        <div className="flex flex-col gap-1">
          <p className="text-18 font-extrabold">
            {judul ?? 'Server sedang disiapkan, mohon tunggu'}
          </p>
          <p className="text-14 text-teks-2">
            {pesan ??
              'Server baru dinyalakan setelah beberapa saat tidak dipakai, biasanya sekitar 1 menit. Halaman akan termuat sendiri; tidak perlu memuat ulang.'}
          </p>
        </div>
      </div>
    );
  }

  if (jenis === 'galat') {
    return (
      <div role="alert" className={`${KARTU} flex flex-wrap items-start gap-[18px] p-6`}>
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-peringatan text-22 font-extrabold text-peringatan-teks-2"
        >
          !
        </span>
        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-1">
          <p className="text-18 font-extrabold">{judul ?? 'Data belum bisa dimuat'}</p>
          <p className="text-14 text-teks-2">
            {pesan ??
              'Periksa koneksi internet Anda, lalu coba lagi. Bila masih gagal, coba beberapa menit lagi.'}
          </p>
        </div>
        {onCobaLagi && <Tombol onClick={onCobaLagi}>Coba lagi</Tombol>}
      </div>
    );
  }

  // jenis === 'kosong'
  return (
    <div className={`${KARTU} flex flex-col items-center gap-2.5 px-6 py-10 text-center`}>
      <IkonKosong />
      <p className="text-18 font-extrabold">{judul ?? 'Belum ada data'}</p>
      {pesan && <p className="max-w-[460px] text-14 text-teks-2">{pesan}</p>}
      {aksi && <div className="mt-2">{aksi}</div>}
    </div>
  );
};

export default KeadaanMuat;

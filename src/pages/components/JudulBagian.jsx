const IkonKawung = () => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 26 26" className="shrink-0">
    <ellipse cx="13" cy="6" rx="3.4" ry="5.6" className="fill-emas" />
    <ellipse cx="13" cy="20" rx="3.4" ry="5.6" className="fill-emas" />
    <ellipse cx="6" cy="13" rx="5.6" ry="3.4" className="fill-oker" />
    <ellipse cx="20" cy="13" rx="5.6" ry="3.4" className="fill-oker" />
    <circle cx="13" cy="13" r="1.6" className="fill-gelap" />
  </svg>
);

const JudulBagian = ({ judul, subjudul, aksi, id, ukuran = 'besar', tingkat = 'h2' }) => {
  const Judul = tingkat;
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <Judul
          id={id}
          className={`flex items-center gap-2.5 font-extrabold ${ukuran === 'besar' ? 'text-24' : 'text-18'}`}
        >
          <IkonKawung />
          {judul}
        </Judul>
        {subjudul && <p className="mt-1 text-14 text-teks-2">{subjudul}</p>}
      </div>
      {aksi}
    </div>
  );
};

export default JudulBagian;

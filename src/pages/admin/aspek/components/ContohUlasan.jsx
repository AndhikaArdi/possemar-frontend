import KartuUlasanAdmin from '@admin/components/KartuUlasanAdmin';

// Contoh ulasan (2): ulasan tampil terbaru dengan sebutan aspek ini (5 negatif atau 3 positif).
// Label aspek apa adanya dari model; teks dirender sebagai teks.
const ContohUlasan = ({ id, judul, daftar, kosong, onSemua }) => (
  <section
    aria-labelledby={id}
    className="flex flex-col gap-3 rounded-kotak border border-garis bg-putih p-5"
  >
    <div className="flex flex-wrap items-baseline justify-between gap-3">
      <h2 id={id} className="text-17 font-extrabold">
        {judul}
      </h2>
      <button type="button" onClick={onSemua} className="text-14 font-bold text-sogan">
        Lihat semua di Jelajah Ulasan →
      </button>
    </div>
    {daftar.length === 0 ? (
      <p className="text-14 text-teks-2">{kosong}</p>
    ) : (
      <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
        {daftar.map((u) => (
          <KartuUlasanAdmin key={u.id} ulasan={u} varian="kotak" />
        ))}
      </div>
    )}
  </section>
);

export default ContohUlasan;

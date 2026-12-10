import KartuUlasanAdmin from '@admin/components/KartuUlasanAdmin';

// "Ulasan negatif terbaru" (2 no. 6): 5 ulasan tampil terbaru dengan sebutan negatif; teks
// dirender sebagai teks (aturan 5 no. 3). A-20 mengirim cuplikan + kode aspek negatif.
const UlasanNegatif = ({ daftar, onJelajah }) => (
  <section
    aria-labelledby="judul-ulasan-negatif"
    className="min-w-0 flex-[3_1_520px] rounded-kotak border border-garis bg-putih p-5"
  >
    <div className="flex flex-wrap items-baseline justify-between gap-3">
      <h2 id="judul-ulasan-negatif" className="text-17 font-extrabold">
        Ulasan negatif terbaru
      </h2>
      <button type="button" onClick={onJelajah} className="text-14 font-bold text-sogan">
        Jelajah ulasan →
      </button>
    </div>
    {daftar.length === 0 ? (
      <p className="mt-3 text-14 text-teks-2">Belum ada ulasan negatif di periode ini.</p>
    ) : (
      <div className="mt-2">
        {daftar.map((u) => (
          <KartuUlasanAdmin
            key={u.id}
            ulasan={{
              ...u,
              teks: u.cuplikan,
              aspek: u.aspek_negatif.map((kode) => ({ aspek: kode, sentimen: 'negative' })),
            }}
          />
        ))}
      </div>
    )}
  </section>
);

export default UlasanNegatif;

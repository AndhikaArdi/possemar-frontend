import { useAmatiHero } from '@hooks/useAmatiHero';

const Beranda = () => {
  const refHero = useAmatiHero();
  return (
    <div className="mx-auto w-full max-w-isi px-6 pt-8">
      <section
        ref={refHero}
        aria-label="Hero (sementara)"
        className="latar-hero flex h-[420px] items-center justify-center rounded-hero text-putih"
      >
        <p className="text-18 font-bold">Hero (sementara): gulir ke bawah untuk melihat navbar 2</p>
      </section>
      <section className="py-16">
        <h1 className="font-judul text-40 font-extrabold">Beranda</h1>
        <p className="mt-2 text-15 text-teks-2">Isi Beranda dibangun di Langkah 5.1.</p>
        <div aria-hidden="true" className="h-[900px]" />
      </section>
    </div>
  );
};

export default Beranda;

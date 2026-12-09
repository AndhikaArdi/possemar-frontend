// Kerangka satu baris daftar kantor pos (nomor, foto, dua garis teks) saat memuat
const BarisKerangka = () => (
  <div aria-hidden="true" className="flex items-center gap-4 px-5 py-4">
    <div className="size-9 shrink-0 animate-kedip rounded-full bg-kerangka" />
    <div className="h-16 w-[84px] shrink-0 animate-kedip rounded-isian bg-kerangka-2" />
    <div className="flex flex-1 flex-col gap-2">
      <div className="h-3.5 w-1/2 animate-kedip rounded-lencana bg-kerangka" />
      <div className="h-3 w-1/3 animate-kedip rounded-lencana bg-kerangka-2" />
    </div>
  </div>
);

export default BarisKerangka;

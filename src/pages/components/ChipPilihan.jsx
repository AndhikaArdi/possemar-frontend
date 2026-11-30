const ChipPilihan = ({ terpilih = false, onClick, onHapus, labelHapus, children }) => {
  if (onHapus) {
    return (
      <span className="inline-flex h-9 items-center gap-1 rounded-full bg-chip-aktif pr-1 pl-3 text-13 font-semibold text-sogan-tua">
        {children}
        <button
          type="button"
          onClick={onHapus}
          aria-label={labelHapus ?? `Hapus ${typeof children === 'string' ? children : 'filter'}`}
          className="flex size-7 items-center justify-center rounded-full hover:bg-terpilih"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={terpilih}
      onClick={onClick}
      className={`inline-flex h-10 items-center rounded-full border px-3.5 text-14 font-semibold ${
        terpilih
          ? 'border-gelap bg-gelap text-putih'
          : 'border-garis-isian bg-putih text-teks hover:bg-gading'
      }`}
    >
      {children}
    </button>
  );
};

export default ChipPilihan;

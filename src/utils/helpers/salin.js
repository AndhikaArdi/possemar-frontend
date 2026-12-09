// Menyalin teks ke papan klip. Hasil false bila browser menolak atau tidak mendukung
// (mis. bukan HTTPS); pemanggil lalu menampilkan teks terpilih untuk disalin manual.
export const salinTeks = async (teks) => {
  if (!navigator.clipboard?.writeText) return false;
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    return false;
  }
};

// Memilih seluruh isi elemen, agar bisa disalin dengan Ctrl+C atau menu salin ponsel
export const pilihIsi = (elemen) => {
  const pilihan = window.getSelection?.();
  if (!elemen || !pilihan) return;
  pilihan.removeAllRanges();
  pilihan.selectAllChildren(elemen);
};

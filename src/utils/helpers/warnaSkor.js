export const AMBANG_SKOR = Object.freeze({ tinggi: 70, sedang: 50 });

export const warnaSkor = (skor) => {
  if (skor === null || skor === undefined || Number.isNaN(Number(skor))) return 'garis-tombol';
  if (skor >= AMBANG_SKOR.tinggi) return 'skor-tinggi';
  if (skor >= AMBANG_SKOR.sedang) return 'skor-sedang';
  return 'skor-rendah';
};

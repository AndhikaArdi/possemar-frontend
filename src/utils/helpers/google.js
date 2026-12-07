const ALAMAT_GIS = 'https://accounts.google.com/gsi/client';

let janji = null;

// Memuat skrip Google Identity Services sekali. Bila gagal, panggilan berikutnya mencoba lagi.
export const muatSkripGoogle = () => {
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (!janji) {
    janji = new Promise((selesai, gagal) => {
      const skrip = document.createElement('script');
      skrip.src = ALAMAT_GIS;
      skrip.async = true;
      skrip.onload = () =>
        window.google?.accounts?.id ? selesai(window.google) : gagal(new Error('GIS'));
      skrip.onerror = () => gagal(new Error('GIS'));
      document.head.append(skrip);
    }).catch((galat) => {
      janji = null;
      throw galat;
    });
  }
  return janji;
};

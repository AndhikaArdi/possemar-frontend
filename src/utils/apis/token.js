const KUNCI = Object.freeze({
  user: 'possemar.token.user',
  admin: 'possemar.token.admin',
});

const kunciUntuk = (sisi) => {
  const kunci = KUNCI[sisi];
  if (!kunci) throw new Error(`Sisi sesi tidak dikenal: ${sisi}`);
  return kunci;
};

export const bacaToken = (sisi) => {
  const kunci = kunciUntuk(sisi);
  try {
    return window.localStorage.getItem(kunci);
  } catch {
    return null;
  }
};

export const simpanToken = (sisi, token) => {
  const kunci = kunciUntuk(sisi);
  try {
    window.localStorage.setItem(kunci, token);
  } catch {
    // Sesi tetap berjalan sampai halaman dimuat ulang
  }
};

export const hapusToken = (sisi) => {
  const kunci = kunciUntuk(sisi);
  try {
    window.localStorage.removeItem(kunci);
  } catch {
    // Tidak ada yang bisa dihapus
  }
};

const pendengar = new Set();

export const saatSesiBerakhir = (fn) => {
  pendengar.add(fn);
  return () => pendengar.delete(fn);
};

export const umumkanSesiBerakhir = (sisi) => {
  pendengar.forEach((fn) => fn(sisi));
};

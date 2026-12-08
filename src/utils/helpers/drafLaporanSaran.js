// Draf Laporan & Saran saat sesi berakhir ketika mengirim: disimpan di tab ini saja
// (sessionStorage), lalu dikembalikan setelah masuk lagi dengan akun yang sama.
const KUNCI = 'possemar.draf.laporanSaran';

export const simpanDrafLaporan = (penggunaId, { topik, pesan }) => {
  try {
    window.sessionStorage.setItem(KUNCI, JSON.stringify({ penggunaId, topik, pesan }));
  } catch {
    // Penyimpanan ditolak browser: draf hilang, form tetap berjalan
  }
};

export const hapusDrafLaporan = () => {
  try {
    window.sessionStorage.removeItem(KUNCI);
  } catch {
    // abaikan
  }
};

// Draf milik akun lain tidak dikembalikan
export const bacaDrafLaporan = (penggunaId) => {
  try {
    const draf = JSON.parse(window.sessionStorage.getItem(KUNCI) ?? 'null');
    if (!draf || draf.penggunaId !== penggunaId) return null;
    return {
      topik: typeof draf.topik === 'string' ? draf.topik : '',
      pesan: typeof draf.pesan === 'string' ? draf.pesan : '',
    };
  } catch {
    return null;
  }
};

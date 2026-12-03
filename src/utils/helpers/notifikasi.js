import toast from 'react-hot-toast';

// Satu pintu pemberitahuan: toast untuk pesan singkat, sweetalert2 untuk konfirmasi.
// sweetalert2 dimuat saat konfirmasi pertama dibuka, tidak ikut berkas awal.

export const DURASI_TOAST_MS = 4000;

export const GAYA_TOAST = Object.freeze({
  className:
    '!rounded-kotak !border !border-garis !bg-putih !px-4 !py-3 !text-14 !text-teks !shadow-lg',
  success: { iconTheme: { primary: '#2e5e8c', secondary: '#ffffff' } },
  error: { iconTheme: { primary: '#7a2e10', secondary: '#ffffff' } },
});

export const pesanGalat = (galat) =>
  typeof galat === 'string' ? galat : (galat?.pesan ?? 'Terjadi kesalahan. Coba lagi.');

// id = isi pesan, agar pesan yang sama tidak bertumpuk
export const beritahu = {
  berhasil: (pesan) => toast.success(pesan, { id: pesan }),
  info: (pesan) => toast(pesan, { id: pesan }),
  galat: (galat) => {
    const pesan = pesanGalat(galat);
    return toast.error(pesan, { id: pesan });
  },
};

const KELAS_TOMBOL = 'inline-flex h-11 items-center rounded-tombol px-5 text-14 font-bold';

const kelasKonfirmasi = (bahaya) => ({
  popup: '!rounded-kotak !bg-putih !p-6 !font-sans !text-teks',
  title: '!p-0 !text-left !text-17 !font-extrabold !text-teks',
  htmlContainer: '!m-0 !mt-2 !p-0 !text-left !text-14 !text-teks-2',
  actions: '!mt-6 !w-full !justify-end gap-3',
  confirmButton: `${KELAS_TOMBOL} text-putih ${bahaya ? 'bg-peringatan-teks hover:bg-peringatan-teks-2' : 'bg-sogan hover:bg-sogan-tua'}`,
  cancelButton: `${KELAS_TOMBOL} border border-garis-isian bg-putih text-teks hover:bg-gading`,
});

// Mengembalikan true bila tombol "ya" ditekan. bahaya: fokus awal di tombol Batal.
export const konfirmasi = async ({ judul, teks, ya = 'Ya', batal = 'Batal', bahaya = false }) => {
  const { default: Swal } = await import('sweetalert2');
  const hasil = await Swal.fire({
    title: judul,
    text: teks,
    showCancelButton: true,
    confirmButtonText: ya,
    cancelButtonText: batal,
    reverseButtons: true,
    focusCancel: bahaya,
    buttonsStyling: false,
    customClass: kelasKonfirmasi(bahaya),
  });
  return hasil.isConfirmed === true;
};

import { LABEL_JENIS_PEKERJAAN } from '@helpers/pekerjaan';

const DIKUNCI = ['perbarui_data', 'analisis', 'tambah_kantor'];

const daftarKata = (kata) =>
  kata.length <= 1 ? (kata[0] ?? '') : `${kata.slice(0, -1).join(', ')} dan ${kata.at(-1)}`;

// Banner kunci bersama (fitur_perbarui_data.md 11): pekerjaan apa yang berjalan dan pekerjaan
// apa yang tidak bisa dimulai. Dipakai tab Perbarui Data dan Update Analisis (6.4).
const BannerKunci = ({ pekerjaan }) => {
  const lain = DIKUNCI.filter((j) => j !== pekerjaan.jenis).map((j) => LABEL_JENIS_PEKERJAAN[j]);
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-kotak border border-info-garis bg-info px-4 py-3 text-14 text-info-teks"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0" fill="none">
        <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="2" />
      </svg>
      <p>
        <strong>{LABEL_JENIS_PEKERJAAN[pekerjaan.jenis] ?? 'Pekerjaan'} sedang berjalan.</strong>{' '}
        {daftarKata(lain)} tidak bisa dimulai sampai pekerjaan ini selesai. Halaman ini boleh
        ditutup; proses tetap berjalan dan hasilnya tersimpan di Riwayat.
      </p>
    </div>
  );
};

export default BannerKunci;

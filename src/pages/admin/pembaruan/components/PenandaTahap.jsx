import { jamWib, posisiTahap } from '@helpers/pekerjaan';

const KOLOM_LEBAR = { 5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6' };

// Deret langkah pekerjaan (Perbarui Data 6 langkah, Update Analisis 5 langkah), masing-masing
// dengan jam mulai dari `tahap_mulai` (PekerjaanDetail, Q3 6.3); langkah Selesai memakai jam `selesai`.
const PenandaTahap = ({ daftar, pekerjaan }) => {
  const posisi = posisiTahap(daftar, pekerjaan);
  const selesai = pekerjaan.status === 'selesai';
  return (
    <ol
      className={`grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 ${KOLOM_LEBAR[daftar.length] ?? 'lg:grid-cols-6'}`}
    >
      {daftar.map((t, i) => {
        const lewat = i < posisi || (selesai && i === posisi);
        const sekarang = i === posisi && !selesai;
        const waktu =
          t.kode === 'selesai'
            ? selesai && pekerjaan.selesai
            : (pekerjaan.tahap_mulai?.[t.kode] ?? (i === 0 ? pekerjaan.mulai : null));
        const jam = waktu ? jamWib(waktu) : '';
        const keadaan = lewat ? 'selesai' : sekarang ? 'sedang berjalan' : 'belum';
        return (
          <li
            key={t.kode}
            aria-current={sekarang ? 'step' : undefined}
            className="flex flex-col gap-1.5"
          >
            <span
              aria-hidden="true"
              className={`h-1 rounded-full ${lewat ? 'bg-data-positif' : sekarang ? 'bg-emas' : 'bg-garis-pemisah'}`}
            />
            <span className="flex items-center gap-2 text-14 font-bold">
              <span
                aria-hidden="true"
                className={`flex size-6 shrink-0 items-center justify-center rounded-full text-12 ${
                  lewat
                    ? 'bg-data-positif text-putih'
                    : sekarang
                      ? 'bg-sogan text-putih'
                      : 'bg-garis-pemisah text-teks-2'
                }`}
              >
                {lewat ? '✓' : i + 1}
              </span>
              <span className={lewat || sekarang ? 'text-teks' : 'text-teks-2'}>{t.label}</span>
              <span className="sr-only">({keadaan})</span>
            </span>
            <span className="text-12 text-teks-2">
              {jam && `${jam} · `}
              {t.keterangan}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default PenandaTahap;

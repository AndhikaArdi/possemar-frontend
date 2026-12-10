import { LABEL_SENTIMEN, labelPendekAspek } from '@data/aspek';

const WARNA = {
  positive: 'bg-info text-info-teks-2',
  neutral: 'bg-garis-pemisah text-teks-isi',
  negative: 'bg-peringatan text-peringatan-teks-2',
};

const DASAR =
  'inline-flex items-center rounded-lencana px-2 py-0.5 text-12 leading-[18px] font-semibold whitespace-nowrap';

// Label aspek (+ sentimen) hasil model: "Parkir · negatif". Label pendek (sisi_admin.md 6).
// Kotak kecil bersudut 4 px seperti kanvas; tanpa aspek: garis putus-putus "tanpa aspek".
const ChipAspek = ({ aspek, sentimen, tanpaAspek = false }) => {
  if (tanpaAspek) {
    return (
      <span className={`${DASAR} border border-dashed border-garis-tombol text-teks-2`}>
        tanpa aspek
      </span>
    );
  }
  return (
    <span className={`${DASAR} ${WARNA[sentimen] ?? WARNA.neutral}`}>
      {labelPendekAspek(aspek)}
      {sentimen && ` · ${LABEL_SENTIMEN[sentimen] ?? sentimen}`}
    </span>
  );
};

export default ChipAspek;

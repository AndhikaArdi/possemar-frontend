import Lencana from '@components/Lencana';
import { LABEL_SENTIMEN, labelPendekAspek } from '@data/aspek';

const WARNA = { positive: 'biru', neutral: 'abu', negative: 'oranye' };

// Label aspek (+ sentimen) hasil model: "Parkir · negatif". Label pendek (sisi_admin.md 6).
// Tanpa aspek: kotak bergaris putus-putus "tanpa aspek".
const ChipAspek = ({ aspek, sentimen, tanpaAspek = false }) => {
  if (tanpaAspek) {
    return (
      <span className="inline-flex items-center rounded-full border border-dashed border-garis-tombol px-2 py-0.5 text-12 font-semibold text-teks-2">
        tanpa aspek
      </span>
    );
  }
  const label = labelPendekAspek(aspek);
  return (
    <Lencana warna={WARNA[sentimen] ?? 'abu'}>
      {label}
      {sentimen && ` · ${LABEL_SENTIMEN[sentimen] ?? sentimen}`}
    </Lencana>
  );
};

export default ChipAspek;

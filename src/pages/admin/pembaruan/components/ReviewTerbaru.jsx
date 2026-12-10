import ChipAspek from '@admin/components/ChipAspek';
import KeadaanMuat from '@components/KeadaanMuat';
import Lencana from '@components/Lencana';
import { LABEL_ALASAN } from '@helpers/pekerjaan';

const Label = ({ aspek }) =>
  aspek.length === 0 ? (
    <ChipAspek tanpaAspek />
  ) : (
    aspek.map((x) => <ChipAspek key={x.aspek} aspek={x.aspek} sentimen={x.sentimen} />)
  );

// 20 review terakhir yang dianalisis (A-81): kantor, alasan, cuplikan, label (lama → baru untuk
// teks berubah dan versi lama). Label hanya dibaca.
const ReviewTerbaru = ({ terbaru, berjalan }) => (
  <section
    aria-labelledby="judul-terbaru"
    className="min-w-0 flex-[3_1_520px] overflow-hidden rounded-kotak border border-garis bg-putih"
  >
    <div className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-4">
      <h2 id="judul-terbaru" className="text-17 font-extrabold">
        Review yang baru dianalisis{berjalan ? ' (langsung)' : ''}
      </h2>
      <span className="text-13 text-teks-2">20 terakhir · label hanya dibaca</span>
    </div>
    {terbaru.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => terbaru.refetch()} />}
    {terbaru.isPending && <KeadaanMuat jenis="memuat" />}
    {terbaru.data?.length === 0 && (
      <p className="border-t border-garis-pemisah px-5 py-4 text-14 text-teks-2">
        Belum ada review yang selesai dianalisis.
      </p>
    )}
    {terbaru.data?.length > 0 && (
      <ul>
        {terbaru.data.map((r) => {
          const alasan = LABEL_ALASAN[r.alasan ?? 'versi_lama'] ?? LABEL_ALASAN.baru;
          return (
            <li
              key={r.review_id}
              className="grid grid-cols-1 gap-2 border-t border-garis-pemisah px-5 py-3 sm:grid-cols-[150px_minmax(0,1fr)] sm:gap-3"
            >
              <span className="flex flex-col items-start gap-1">
                <strong className="text-13">{r.kantor?.nama ?? '–'}</strong>
                <Lencana warna={alasan.warna}>{alasan.label}</Lencana>
              </span>
              <span className="flex min-w-0 flex-col gap-1.5">
                <span className="truncate text-14 text-teks-isi">
                  {r.cuplikan ?? <em className="text-teks-2">(tanpa teks)</em>}
                </span>
                <span className="flex flex-wrap items-center gap-1.5">
                  {r.aspek_lama && (
                    <>
                      <span className="sr-only">Label lama:</span>
                      <span className="flex flex-wrap gap-1.5 line-through opacity-70">
                        <Label aspek={r.aspek_lama} />
                      </span>
                      <span aria-hidden="true" className="text-12 text-teks-2">
                        →
                      </span>
                      <span className="sr-only">Label baru:</span>
                    </>
                  )}
                  <Label aspek={r.aspek} />
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    )}
  </section>
);

export default ReviewTerbaru;

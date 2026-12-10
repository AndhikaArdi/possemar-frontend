import BatangSentimen from '@admin/components/BatangSentimen';
import { labelPendekAspek } from '@data/aspek';
import { angka } from '@helpers/format';

// "Aspek yang ditemukan di run ini": positif/netral/negatif per aspek dari review yang sudah
// selesai di run ini (fitur_admin_pembaruan_data.md 3.2). Aspek tanpa sebutan tidak ditulis.
const DistribusiRun = ({ distribusi, reviewSelesai }) => {
  const ada = distribusi.filter((d) => d.n > 0).sort((a, b) => b.n - a.n);
  const sebutan = ada.reduce((s, d) => s + d.n, 0);
  return (
    <section
      aria-labelledby="judul-distribusi"
      className="min-w-0 flex-[2_1_360px] rounded-kotak border border-garis bg-putih p-5"
    >
      <h2 id="judul-distribusi" className="text-17 font-extrabold">
        Aspek yang ditemukan di run ini
      </h2>
      <p className="mt-1 mb-3 text-13 text-teks-2">
        Dari {angka(reviewSelesai)} review yang sudah selesai · {angka(sebutan)} sebutan
      </p>
      {ada.length === 0 ? (
        <p className="text-14 text-teks-2">Belum ada sebutan aspek.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {ada.map((d) => (
            <li
              key={d.aspek}
              className="grid grid-cols-[130px_minmax(0,1fr)_42px] items-center gap-2 text-13"
            >
              <span>{labelPendekAspek(d.aspek)}</span>
              <BatangSentimen
                positif={d.positif}
                netral={d.netral}
                negatif={d.negatif}
                label={labelPendekAspek(d.aspek)}
                className="h-2.5"
              />
              <strong className="text-right tabular-nums">{angka(d.n)}</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default DistribusiRun;

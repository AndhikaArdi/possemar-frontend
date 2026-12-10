import { angka } from '@helpers/format';

// Kantor pos yang paling banyak mendapat review baru dianalisis di run ini, dengan sebutan
// negatif yang bertambah (fitur_admin_pembaruan_data.md 3.2)
const DampakKantor = ({ daftar }) => (
  <section
    aria-labelledby="judul-dampak"
    className="min-w-0 flex-[2_1_340px] rounded-kotak border border-garis bg-putih p-5"
  >
    <h2 id="judul-dampak" className="text-17 font-extrabold">
      Dampak per kantor pos
    </h2>
    <p className="mt-1 mb-2.5 text-13 text-teks-2">
      Review dianalisis dan sebutan negatif yang bertambah di run ini
    </p>
    {daftar.length === 0 ? (
      <p className="text-14 text-teks-2">Belum ada review yang selesai dianalisis.</p>
    ) : (
      <ul>
        {daftar.map((d) => (
          <li
            key={d.kantor.id}
            className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-t border-garis-pemisah py-2 text-14"
          >
            <span className="min-w-0 truncate">{d.kantor.nama}</span>
            <span className="text-right tabular-nums">{angka(d.dianalisis)} review</span>
            <strong
              className={`text-right tabular-nums ${d.negatif_bertambah > 0 ? 'text-peringatan-teks-2' : 'text-teks-2'}`}
            >
              +{angka(d.negatif_bertambah)} negatif
            </strong>
          </li>
        ))}
      </ul>
    )}
  </section>
);

export default DampakKantor;

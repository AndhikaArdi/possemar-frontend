import Lencana from '@components/Lencana';
import { labelJenisLaporanTempat } from '@data/laporan';
import { tanggalPendek } from '@helpers/format';

// "Laporan data tempat" (2; Admin dan Superuser). `laporan` null = backend tidak mengirim
// (Pemantau, aturan 4 no. 2): hanya catatan, tanpa jumlah. Ditindak lewat Moderasi.
const LaporanTempatKantor = ({ laporan, onModerasi }) => {
  if (laporan === null) {
    return (
      <p className="rounded-isian border border-dashed border-garis-isian px-3.5 py-3 text-13 text-teks-2">
        Laporan data tempat dari user hanya terlihat oleh Admin dan Superuser.
      </p>
    );
  }
  return (
    <section
      aria-labelledby="judul-laporan-tempat"
      className="flex flex-col gap-1 rounded-kotak border border-garis bg-putih p-5"
    >
      <h2 id="judul-laporan-tempat" className="mb-1 text-17 font-extrabold">
        Laporan data tempat
      </h2>
      {laporan.length === 0 ? (
        <p className="text-14 text-teks-2">Belum ada laporan data tempat untuk kantor pos ini.</p>
      ) : (
        <ul>
          {laporan.map((l) => (
            <li
              key={l.id}
              className="flex flex-col gap-1 border-t border-garis-pemisah py-2.5 first:border-t-0"
            >
              <span className="flex flex-wrap items-center gap-2">
                <strong className="text-14">{labelJenisLaporanTempat(l.jenis) ?? l.jenis}</strong>
                {l.ditinjau_pada ? (
                  <Lencana warna="biru">Sudah ditinjau</Lencana>
                ) : (
                  <Lencana warna="kuning">Belum ditinjau</Lencana>
                )}
              </span>
              {l.isi && <span className="text-13 text-teks-isi">“{l.isi}”</span>}
              <span className="text-12 text-teks-2">
                {l.pelapor?.nama_tampilan ?? 'User'} · {tanggalPendek(l.dibuat_pada)}
                {l.ditinjau_oleh &&
                  ` · ditinjau ${l.ditinjau_oleh.nama}, ${tanggalPendek(l.ditinjau_pada)}`}
              </span>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        onClick={onModerasi}
        className="mt-1 self-start text-13 font-bold text-sogan hover:underline"
      >
        Tangani di Moderasi →
      </button>
    </section>
  );
};

export default LaporanTempatKantor;

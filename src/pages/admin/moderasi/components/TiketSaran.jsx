import KeadaanMuat from '@components/KeadaanMuat';
import Lencana from '@components/Lencana';
import Tombol from '@components/Tombol';
import { labelTopik } from '@data/laporan';
import { potongTeks, tanggalJam } from '@helpers/format';
import { statusBalasan } from '@helpers/moderasi';
import { beritahu } from '@helpers/notifikasi';
import { useDetailLaporanSaran } from '@hooks/data/admin/laporan';
import TulisBalasan from './TulisBalasan';

const DL = 'grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-3 gap-y-1 text-13';

const salinEmail = async (email) => {
  try {
    await navigator.clipboard.writeText(email);
    beritahu.berhasil('Email disalin.');
  } catch {
    beritahu.galat('Email gagal disalin. Salin manual dari kolom Dari.');
  }
};

// Panel satu tiket Laporan & Saran (2.3; A-52): kartu tiket/surat, bukan chat. Kepala (nomor,
// topik, status, ringkasan = topik + cuplikan 80), surat dari user, balasan terkirim (judul,
// pengirim, admin, dibaca), lalu Tulis balasan. Semua isi dirender sebagai teks.
const TiketSaran = ({ id }) => {
  const detail = useDetailLaporanSaran(id);
  const t = detail.data;
  if (detail.isError) {
    return <KeadaanMuat jenis="galat" onCobaLagi={() => detail.refetch()} />;
  }
  if (!t) return <KeadaanMuat jenis="memuat" />;
  const topik = labelTopik(t.topik) ?? t.topik;
  const status = statusBalasan(t.balasan.length);

  return (
    <section
      aria-labelledby="judul-tiket"
      className="min-w-0 flex-[2_1_480px] overflow-hidden rounded-kotak border border-garis bg-putih"
    >
      <div className="flex flex-wrap items-start gap-3 border-b border-garis px-5 py-4">
        <div className="flex min-w-0 flex-[1_1_260px] flex-col gap-1.5">
          <span className="flex flex-wrap items-center gap-2">
            <Lencana warna="gelap">{t.nomor_tiket}</Lencana>
            <Lencana>{topik}</Lencana>
            <Lencana warna={status.warna}>{status.label}</Lencana>
          </span>
          <h2 id="judul-tiket" className="text-17 font-extrabold">
            {topik}: {potongTeks(t.pesan.replace(/\s+/g, ' '), 80)}
          </h2>
        </div>
        <Tombol varian="sekunder" ukuran="kecil" onClick={() => salinEmail(t.pelapor.email)}>
          Salin email
        </Tombol>
      </div>
      <div className="flex flex-col gap-3 px-5 py-4">
        <article
          aria-label="Pesan dari user"
          className="rounded-isian border border-garis bg-gading p-4"
        >
          <dl className={DL}>
            <dt className="text-teks-2">Dari</dt>
            <dd>
              <strong>{t.pelapor.nama_tampilan}</strong> · {t.pelapor.email}
            </dd>
            <dt className="text-teks-2">Kepada</dt>
            <dd>Tim PosSemar</dd>
            <dt className="text-teks-2">Tanggal</dt>
            <dd>{tanggalJam(t.dibuat_pada)}</dd>
            <dt className="text-teks-2">Topik</dt>
            <dd>{topik}</dd>
          </dl>
          <p className="mt-3 text-14 leading-relaxed whitespace-pre-line">{t.pesan}</p>
        </article>
        {t.balasan.length > 0 && (
          <h3 className="text-12 font-bold text-teks-2">Balasan terkirim · {t.balasan.length}</h3>
        )}
        {t.balasan.map((b) => (
          <article
            key={b.id}
            aria-label={`Balasan admin: ${b.judul}`}
            className="rounded-isian border border-garis p-4"
          >
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <strong className="text-14">{b.judul}</strong>
              {b.dibaca_pada ? (
                <Lencana>Dibaca {tanggalJam(b.dibaca_pada)}</Lencana>
              ) : (
                <Lencana warna="kuning">Belum dibaca</Lencana>
              )}
            </div>
            <dl className={DL}>
              <dt className="text-teks-2">Dari</dt>
              <dd>
                Tim PosSemar{' '}
                <span className="text-teks-2">
                  · dikirim oleh <strong className="text-sogan">{b.admin?.nama ?? 'admin'}</strong>{' '}
                  (hanya terlihat admin)
                </span>
              </dd>
              <dt className="text-teks-2">Kepada</dt>
              <dd>{t.pelapor.nama_tampilan}</dd>
              <dt className="text-teks-2">Tanggal</dt>
              <dd>{tanggalJam(b.dibuat_pada)}</dd>
            </dl>
            <p className="mt-3 text-14 leading-relaxed whitespace-pre-line">{b.isi}</p>
          </article>
        ))}
      </div>
      <TulisBalasan key={t.id} tiket={t} />
    </section>
  );
};

export default TiketSaran;

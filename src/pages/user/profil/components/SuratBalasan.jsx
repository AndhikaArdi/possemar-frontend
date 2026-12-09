import { useEffect, useRef } from 'react';
import { Link } from 'react-router';
import Ikon from '@components/Ikon';
import KeadaanMuat from '@components/KeadaanMuat';
import { labelTopik } from '@data/laporan';
import { tanggalJam, tanggalPanjang } from '@helpers/format';
import { useDetailPesan } from '@hooks/data/notifikasi';

// Isi satu surat balasan: kepala surat (Dari Tim PosSemar, PESAN RESMI, Kepada, Tanggal), isi
// sebagai teks biasa, kutipan pesan asal, dan catatan tidak bisa dibalas. Membuka surat
// menandai notifikasinya dibaca (di server).
const SuratBalasan = ({ balasanId, namaPenerima }) => {
  const query = useDetailPesan(balasanId);
  const judul = useRef(null);
  const surat = query.data;

  useEffect(() => {
    if (surat?.id) judul.current?.focus({ preventScroll: true });
  }, [surat?.id]);

  if (query.isError) {
    return (
      <KeadaanMuat
        jenis="kosong"
        judul="Pesan tidak ditemukan"
        pesan="Pesan ini tidak ada atau bukan milik akunmu."
      />
    );
  }
  if (!surat) return <KeadaanMuat jenis="memuat" baris={6} />;

  const { laporan } = surat;
  return (
    <article aria-labelledby="judul-surat" className="flex min-h-full flex-col">
      <header className="flex flex-col gap-3 border-b border-garis-pemisah px-5 pt-5 pb-4 sm:px-6">
        <h2
          id="judul-surat"
          ref={judul}
          tabIndex={-1}
          className="text-22 leading-snug font-extrabold focus:outline-none"
        >
          {surat.judul}
        </h2>
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-isian bg-gelap text-emas-muda"
          >
            <Ikon nama="balas" />
          </span>
          <dl className="grid grid-cols-[64px_minmax(0,1fr)] gap-x-2.5 gap-y-0.5 text-14">
            <dt className="text-teks-2">Dari</dt>
            <dd className="flex flex-wrap items-center gap-2">
              <strong>Tim PosSemar</strong>
              <span className="rounded-full border border-emas-muda bg-kuning px-[7px] py-0.5 text-11 font-extrabold tracking-[0.04em] text-kuning-teks">
                PESAN RESMI
              </span>
            </dd>
            <dt className="text-teks-2">Kepada</dt>
            <dd>{namaPenerima}</dd>
            <dt className="text-teks-2">Tanggal</dt>
            <dd>{tanggalJam(surat.dibuat_pada)}</dd>
          </dl>
        </div>
      </header>

      <p className="px-5 py-5 text-15 leading-[1.7] whitespace-pre-line sm:px-6">{surat.isi}</p>

      <blockquote className="mx-5 flex flex-col gap-1 rounded-r-isian border-l-4 border-garis-tombol bg-gading px-4 py-3.5 sm:mx-6">
        <span className="text-12 font-bold text-teks-2">
          Membalas pesan Anda · {laporan.nomor_tiket} · {labelTopik(laporan.topik) ?? laporan.topik}{' '}
          · dikirim {tanggalPanjang(laporan.dibuat_pada)}
        </span>
        <span className="text-14 leading-relaxed whitespace-pre-line text-teks-isi">
          {laporan.pesan}
        </span>
      </blockquote>

      <div className="mx-5 mt-auto mb-6 pt-5 sm:mx-6">
        <p
          role="note"
          className="rounded-isian border border-dashed border-garis-tombol px-4 py-3.5 text-14 leading-normal"
        >
          Pesan ini tidak bisa dibalas. Untuk menyampaikan hal lain, kirim laporan baru di halaman{' '}
          <Link to="/laporan-saran" className="font-bold text-sogan underline underline-offset-2">
            Laporan &amp; Saran
          </Link>
          .
        </p>
      </div>
    </article>
  );
};

export default SuratBalasan;

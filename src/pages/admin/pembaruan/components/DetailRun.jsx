import { useEffect, useRef } from 'react';
import KeadaanMuat from '@components/KeadaanMuat';
import Lencana from '@components/Lencana';
import Tombol from '@components/Tombol';
import { angka, tanggalJam, usd } from '@helpers/format';
import { LABEL_JENIS_PEKERJAAN } from '@helpers/pekerjaan';
import {
  LABEL_DILEWATI,
  STATUS_PEKERJAAN,
  durasiPekerjaan,
  durasiSingkat,
  pemicuPekerjaan,
} from '@helpers/riwayat';
import { useDetailPekerjaan } from '@hooks/data/admin/pekerjaan';
import DetailAnalisis from './DetailAnalisis';
import DetailPerbarui from './DetailPerbarui';

const KOTAK_ABU = 'rounded-isian border border-garis bg-gading px-4 py-3 text-14 text-teks-isi';
const KOTAK_ORANYE =
  'rounded-isian border border-bahaya-garis bg-peringatan px-3.5 py-3 text-14 text-peringatan-teks';

const AKIBAT_GAGAL = {
  perbarui_data: 'Database tidak berubah oleh run ini.',
  analisis:
    'Batch yang sudah selesai tetap tersimpan; review lainnya diambil lagi pada Update Analisis berikutnya.',
  tambah_kantor: 'Kantor pos tidak disimpan.',
  persetujuan_tempat: 'Data tempat tidak berubah.',
};

const Baris = ({ label, children }) => (
  <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
    <dt className="w-36 shrink-0 text-teks-2">{label}</dt>
    <dd className="min-w-0 break-all">{children ?? '–'}</dd>
  </div>
);

// Tambah Kantor Pos: Place ID, hasil run, disimpan atau tidak, biaya (fitur_admin_kantor_pos.md 4)
const DetailTambahKantor = ({ pekerjaan }) => {
  const r = pekerjaan.ringkasan ?? {};
  return (
    <dl className="flex flex-col gap-2 text-14">
      <Baris label="Place ID">
        {r.place_id && <code className="font-mono text-13">{r.place_id}</code>}
      </Baris>
      <Baris label="Nama di Google">{r.nama}</Baris>
      <Baris label="Kategori">{r.kategori}</Baris>
      <Baris label="Ulasan Google">
        {r.jumlah_ulasan_google !== null && r.jumlah_ulasan_google !== undefined
          ? angka(r.jumlah_ulasan_google)
          : null}
      </Baris>
      <Baris label="Hasil">
        {r.disimpan ? 'Disimpan sebagai kantor pos baru' : 'Tidak disimpan'}
      </Baris>
      <Baris label="Biaya">{usd(pekerjaan.biaya_usd)}</Baris>
    </dl>
  );
};

// Detail satu pekerjaan di bawah daftar Riwayat (fitur_admin_pembaruan_data.md 4), menurut jenis:
// Perbarui Data, Update Analisis, Tambah Kantor Pos, Persetujuan Tempat; baris `dilewati` (PA-08)
// hanya catatan cron tanpa rincian.
const DetailRun = ({ id, perkembangan, onTutup, onBukaKemajuan, onBukaUlasanGagal }) => {
  const detail = useDetailPekerjaan(id);
  const judul = useRef(null);
  const pertama = useRef(true);

  useEffect(() => {
    if (pertama.current) {
      pertama.current = false;
      return;
    }
    judul.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' });
  }, [id]);

  if (detail.isError) {
    return (
      <section className="flex flex-col items-start gap-3 rounded-kotak border border-garis bg-putih p-5 text-14">
        {detail.error?.kode === 'TIDAK_DITEMUKAN' ? (
          <p>Pekerjaan ini tidak ditemukan.</p>
        ) : (
          <KeadaanMuat jenis="galat" onCobaLagi={() => detail.refetch()} />
        )}
        <Tombol varian="sekunder" ukuran="sedang" onClick={onTutup}>
          Tutup detail
        </Tombol>
      </section>
    );
  }
  if (detail.isPending) return <KeadaanMuat jenis="memuat" />;

  const p = detail.data;
  const jenis = LABEL_JENIS_PEKERJAAN[p.jenis] ?? 'Pekerjaan';
  const status = STATUS_PEKERJAAN[p.status] ?? { label: p.status, warna: 'abu' };
  const dilewati = p.status === 'dilewati';
  const berjalan = p.status === 'berjalan';
  const gagal = p.status === 'gagal' || p.status === 'dibatalkan';
  const versi = p.analisis?.versi_model;
  const keterangan = [
    `Pemicu ${pemicuPekerjaan(p)}`,
    !dilewati && !berjalan && `durasi ${durasiSingkat(durasiPekerjaan(p))}`,
    p.biaya_usd !== null && p.biaya_usd !== undefined && `biaya ${usd(p.biaya_usd)}`,
    versi && `model ${versi}`,
    p.analisis?.mode === 'versi_lama' && 'analisis ulang versi lama',
  ].filter(Boolean);

  return (
    <section
      aria-labelledby="judul-detail-run"
      className="flex scroll-mt-4 flex-col gap-4 rounded-kotak border-2 border-gelap bg-putih p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2
            id="judul-detail-run"
            ref={judul}
            className="flex flex-wrap items-center gap-2 text-18 font-extrabold"
          >
            Detail: {jenis} · {tanggalJam(p.mulai)}
            <Lencana warna={status.warna}>{status.label}</Lencana>
          </h2>
          <p className="text-13 text-teks-2">{keterangan.join(' · ')}</p>
        </div>
        <Tombol varian="sekunder" ukuran="sedang" onClick={onTutup}>
          Tutup detail
        </Tombol>
      </div>

      {dilewati && (
        <p className={KOTAK_ABU}>
          <strong>
            Dilewati: {LABEL_DILEWATI[p.pesan_error] ?? p.pesan_error ?? 'tanpa alasan'}.
          </strong>{' '}
          Cron mencatat baris ini tanpa menjalankan pekerjaan. Baris ini tidak memegang kunci dan
          tidak mengubah data.
        </p>
      )}

      {berjalan && (
        <div className={`flex flex-wrap items-center justify-between gap-3 ${KOTAK_ABU}`}>
          <span>Pekerjaan ini masih berjalan; kemajuannya tampil di tab {jenis}.</span>
          <Tombol ukuran="sedang" onClick={() => onBukaKemajuan(p)}>
            Buka kemajuan
          </Tombol>
        </div>
      )}

      {gagal && (
        <p role="alert" className={KOTAK_ORANYE}>
          {p.pesan_error ? `${p.pesan_error} ` : ''}
          {AKIBAT_GAGAL[p.jenis] ?? ''}
        </p>
      )}

      {!dilewati && !berjalan && p.jenis === 'perbarui_data' && (
        <DetailPerbarui pekerjaan={p} perkembangan={perkembangan} />
      )}
      {!dilewati && !berjalan && p.jenis === 'analisis' && (
        <DetailAnalisis pekerjaan={p} onBukaGagal={() => onBukaUlasanGagal(p.id)} />
      )}
      {!dilewati && p.jenis === 'tambah_kantor' && <DetailTambahKantor pekerjaan={p} />}
      {!dilewati && !berjalan && p.jenis === 'persetujuan_tempat' && (
        <p className="text-14 text-teks-isi">
          Data baru <strong>{p.ringkasan?.kantor?.nama ?? 'tempat ini'}</strong> dari run Perbarui
          Data yang menahannya disimpan; di run itu tempat ini kini berstatus Disetujui.
        </p>
      )}
    </section>
  );
};

export default DetailRun;

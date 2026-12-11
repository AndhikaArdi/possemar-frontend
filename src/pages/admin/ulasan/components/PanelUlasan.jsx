import { useRef, useState } from 'react';
import DialogAlasanSembunyikan from '@admin/components/DialogAlasanSembunyikan';
import Bintang from '@components/Bintang';
import FotoOrang from '@components/FotoOrang';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { ALASAN_SEMBUNYIKAN_ULASAN, labelAlasanSembunyikan } from '@data/alasanSembunyikan';
import { cariKecamatan } from '@data/kecamatan';
import { tanggalPendek } from '@helpers/format';
import { LABEL_AKSI_MODERASI, LABEL_SUMBER_ULASAN } from '@helpers/jelajahUlasan';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import {
  useDetailUlasanAdmin,
  useMunculkanUlasan,
  useSembunyikanUlasan,
} from '@hooks/data/admin/moderasi';
import RincianUlasan from './RincianUlasan';

const PENJELASAN =
  'Ulasan dan semua fotonya tidak tampil di sisi user dan tidak dihitung di statistik. ' +
  'Untuk ulasan web, pemiliknya melihat label "Disembunyikan oleh admin" dan alasan di bawah.';

// Panel detail satu ulasan (3; A-41). Label model hanya dibaca. Sembunyikan (dialog alasan wajib)
// dan Munculkan kembali (konfirmasi) hanya untuk Admin/Superuser; daftar dan panel diperbarui
// lewat invalidasi kueri. Klik ganda tidak mengirim dua kali.
const PanelUlasan = ({ id, bolehKelola, onTutup }) => {
  const detail = useDetailUlasanAdmin(id);
  const sembunyikan = useSembunyikanUlasan();
  const munculkan = useMunculkanUlasan();
  const [dialog, setDialog] = useState(false);
  const sedangMunculkan = useRef(false);
  const d = detail.data;

  const kirimSembunyikan = async (badan) => {
    await sembunyikan.mutateAsync({ id, ...badan });
    setDialog(false);
    beritahu.berhasil('Ulasan disembunyikan.');
  };

  const tanganiMunculkan = async () => {
    if (sedangMunculkan.current) return;
    sedangMunculkan.current = true;
    try {
      const ya = await konfirmasi({
        judul: 'Munculkan kembali ulasan ini?',
        teks: 'Ulasan tampil lagi di sisi user dan dihitung kembali di statistik.',
        ya: 'Munculkan',
      });
      if (!ya) return;
      await munculkan.mutateAsync(id);
      beritahu.berhasil('Ulasan dimunculkan kembali.');
    } catch (g) {
      beritahu.galat(g);
    } finally {
      sedangMunculkan.current = false;
    }
  };

  return (
    <aside
      aria-labelledby="judul-panel-ulasan"
      className="flex min-w-0 flex-[1_1_340px] flex-col gap-3.5 rounded-kotak border border-garis bg-putih p-5 lg:sticky lg:top-4 lg:max-w-[420px]"
    >
      {detail.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => detail.refetch()} />}
      {detail.isPending && <KeadaanMuat jenis="memuat" />}
      {d && (
        <>
          <div className="flex items-start gap-2.5">
            <FotoOrang
              src={[d.penulis.foto?.url_kecil, d.penulis.foto?.url]}
              nama={d.penulis.nama}
              id={d.id}
              ukuran={40}
            />
            <div className="flex min-w-0 flex-1 flex-col">
              <h2 id="judul-panel-ulasan" className="text-16 font-extrabold">
                {d.penulis.nama}
              </h2>
              <span className="flex flex-wrap items-center gap-1 text-13 text-teks-2">
                {LABEL_SUMBER_ULASAN[d.sumber] ?? d.sumber} ·{' '}
                <time dateTime={d.tanggal_ulasan}>{tanggalPendek(d.tanggal_ulasan)}</time>
                {d.rating !== null && (
                  <>
                    {' · '}
                    <Bintang nilai={d.rating} ukuran="kecil" />
                  </>
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={onTutup}
              aria-label="Tutup detail ulasan"
              className="flex size-9 items-center justify-center rounded-tombol text-teks-2 hover:bg-gading"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          <p className="text-13 text-teks-2">
            <strong className="text-teks">{d.kantor.nama}</strong> · Kec.{' '}
            {cariKecamatan(d.kantor.kecamatan_id)?.nama ?? '–'}
          </p>
          <p className="text-15 leading-relaxed whitespace-pre-line">
            {d.teks ?? <em className="text-teks-2">(hanya bintang, tanpa teks)</em>}
          </p>
          {d.foto.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Foto ulasan">
              {d.foto.map((f, i) => (
                <li key={f.url}>
                  <a href={f.url} target="_blank" rel="noopener noreferrer">
                    <img
                      src={f.url_kecil ?? f.url}
                      alt={`Foto ulasan ${i + 1} (tab baru)`}
                      className="size-16 rounded-label bg-pengganti object-cover"
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
          <RincianUlasan
            aspek={d.aspek}
            analisis={d.analisis}
            membantu={d.jumlah_membantu}
            laporan={d.laporan}
          />
          {d.disembunyikan && (
            <div className="rounded-isian border border-garis bg-gading p-3 text-13 leading-normal">
              <strong>Disembunyikan oleh admin</strong> · {d.disembunyikan.oleh?.nama ?? 'Admin'},{' '}
              {tanggalPendek(d.disembunyikan.pada)}
              <br />
              Alasan: {d.disembunyikan.alasan}
              {d.perlu_tinjau && (
                <span className="mt-1 block font-semibold text-kuning-teks">
                  Pemilik mengedit ulasan ini setelah disembunyikan; tinjau di Moderasi.
                </span>
              )}
            </div>
          )}
          {d.status_tampil === 'hilang' && (
            <p className="text-13 text-teks-2">
              Ulasan ini sudah hilang dari Google, jadi tidak tampil di sisi user.
            </p>
          )}
          {bolehKelola && d.status_tampil === 'disembunyikan' && (
            <Tombol varian="sekunder" onClick={tanganiMunculkan} memproses={munculkan.isPending}>
              Munculkan kembali
            </Tombol>
          )}
          {bolehKelola && d.status_tampil === 'tampil' && (
            <Tombol varian="garisBahaya" onClick={() => setDialog(true)}>
              Sembunyikan ulasan
            </Tombol>
          )}
          {d.riwayat_moderasi.length > 0 && (
            <div className="flex flex-col gap-1 border-t border-garis-pemisah pt-3">
              <span className="text-12 font-bold text-teks-2">Riwayat moderasi</span>
              <ul className="flex flex-col gap-1 text-12 text-teks-isi">
                {d.riwayat_moderasi.map((r) => (
                  <li key={`${r.aksi}-${r.dibuat_pada}`}>
                    {tanggalPendek(r.dibuat_pada)} · {LABEL_AKSI_MODERASI[r.aksi] ?? r.aksi} oleh{' '}
                    {r.admin?.nama ?? 'admin'}
                    {r.alasan && ` · ${labelAlasanSembunyikan(r.alasan)}`}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
      {dialog && (
        <DialogAlasanSembunyikan
          judul="Sembunyikan ulasan ini?"
          penjelasan={PENJELASAN}
          pilihan={ALASAN_SEMBUNYIKAN_ULASAN}
          onBatal={() => setDialog(false)}
          onKirim={kirimSembunyikan}
        />
      )}
    </aside>
  );
};

export default PanelUlasan;

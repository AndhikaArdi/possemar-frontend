import { useRef } from 'react';
import DialogAlasanSembunyikan from '@admin/components/DialogAlasanSembunyikan';
import Bintang from '@components/Bintang';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { ALASAN_SEMBUNYIKAN_ULASAN, PENJELASAN_SEMBUNYIKAN_ULASAN } from '@data/alasanSembunyikan';
import { labelAlasanLaporan } from '@data/laporan';
import { tanggalPendek } from '@helpers/format';
import { LABEL_SUMBER_ULASAN } from '@helpers/jelajahUlasan';
import { beritahu } from '@helpers/notifikasi';
import { useDetailLaporanUlasan, useTinjauLaporanUlasan } from '@hooks/data/admin/laporan';
import { useAksiTampilUlasan } from '@hooks/useAksiTampilUlasan';

// Panel satu ulasan yang dilaporkan (2.1; A-47): teks lengkap, foto, semua laporan (alasan,
// pelapor, waktu), lalu Sembunyikan (dialog alasan) / Munculkan kembali dan "Tandai sudah ditinjau".
// Sembunyikan/munculkan otomatis menandai semua laporannya sudah ditinjau (backend); panel dan
// daftar dimuat ulang lewat invalidasi kueri. Klik ganda tidak mengirim dua kali.
const PanelLaporanUlasan = ({ id, onTutup }) => {
  const detail = useDetailLaporanUlasan(id);
  const aksi = useAksiTampilUlasan(id);
  const tinjau = useTinjauLaporanUlasan();
  const sedangTinjau = useRef(false);
  const d = detail.data;
  const u = d?.ulasan;
  const belum = d ? d.laporan.filter((l) => !l.ditinjau_pada) : [];
  const peninjau = d?.laporan.find((l) => l.ditinjau_oleh)?.ditinjau_oleh?.nama;

  const tandaiDitinjau = async () => {
    if (sedangTinjau.current) return;
    sedangTinjau.current = true;
    try {
      await tinjau.mutateAsync(id);
      beritahu.berhasil('Laporan ditandai sudah ditinjau.');
    } catch (g) {
      beritahu.galat(g);
    } finally {
      sedangTinjau.current = false;
    }
  };

  return (
    <aside
      aria-labelledby="judul-panel-laporan"
      className="flex min-w-0 flex-[1_1_340px] flex-col gap-3 rounded-kotak border border-garis bg-putih p-5 lg:sticky lg:top-4 lg:max-w-[440px]"
    >
      {detail.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => detail.refetch()} />}
      {detail.isPending && <KeadaanMuat jenis="memuat" />}
      {d && (
        <>
          <div className="flex items-start gap-2">
            <h2 id="judul-panel-laporan" className="flex-1 text-16 font-extrabold">
              {u.kantor.nama} · ulasan {LABEL_SUMBER_ULASAN[u.sumber] ?? u.sumber}
            </h2>
            <button
              type="button"
              onClick={onTutup}
              aria-label="Tutup panel laporan"
              className="flex size-9 items-center justify-center rounded-tombol text-teks-2 hover:bg-gading"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
          <p className="flex flex-wrap items-center gap-1 text-13 text-teks-2">
            {u.penulis.nama} · {tanggalPendek(u.tanggal_ulasan)}
            {u.rating !== null && (
              <>
                {' · '}
                <Bintang nilai={u.rating} ukuran="kecil" />
              </>
            )}
          </p>
          <p className="text-15 leading-relaxed whitespace-pre-line">
            {u.teks ?? <em className="text-teks-2">(hanya bintang, tanpa teks)</em>}
          </p>
          {u.foto.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="Foto ulasan">
              {u.foto.map((f, i) => (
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
          <div className="border-t border-garis-pemisah pt-2.5">
            <h3 className="mb-1.5 text-12 font-bold text-teks-2">Semua laporan untuk ulasan ini</h3>
            <ul className="flex flex-col gap-1.5">
              {d.laporan.map((l) => (
                <li key={l.id} className="flex flex-wrap justify-between gap-x-2.5 text-13">
                  <span>
                    {labelAlasanLaporan(l.alasan) ?? l.alasan}
                    {l.ditinjau_pada && <span className="text-teks-2"> · ditinjau</span>}
                  </span>
                  <span className="text-teks-2">
                    {l.pelapor?.nama_tampilan ?? 'User'} · {tanggalPendek(l.dibuat_pada)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {u.status_tampil === 'tampil' && (
            <>
              <Tombol varian="garisBahaya" onClick={aksi.bukaDialog}>
                Sembunyikan ulasan
              </Tombol>
              {belum.length > 0 ? (
                <Tombol varian="sekunder" onClick={tandaiDitinjau} memproses={tinjau.isPending}>
                  Tandai sudah ditinjau (tidak perlu tindakan)
                </Tombol>
              ) : (
                <p className="rounded-isian bg-info px-3 py-2 text-13 text-info-teks-2">
                  Sudah ditinjau{peninjau ? ` oleh ${peninjau}` : ''}. Ulasan tetap tampil.
                </p>
              )}
            </>
          )}
          {u.status_tampil === 'disembunyikan' && (
            <>
              <p className="rounded-isian border border-garis bg-gading p-3 text-13 leading-normal">
                <strong>Sudah disembunyikan</strong>
                {u.disembunyikan?.oleh ? ` oleh ${u.disembunyikan.oleh.nama}` : ''} · laporan
                otomatis ditandai sudah ditinjau. Laporan tetap tersimpan sebagai bukti.
                {u.disembunyikan?.alasan && (
                  <>
                    <br />
                    Alasan: {u.disembunyikan.alasan}
                  </>
                )}
              </p>
              <Tombol
                varian="sekunder"
                onClick={aksi.munculkanKembali}
                memproses={aksi.memprosesMunculkan}
              >
                Munculkan kembali
              </Tombol>
            </>
          )}
          {u.status_tampil === 'hilang' && (
            <p className="text-13 text-teks-2">
              Ulasan ini sudah hilang dari Google, jadi tidak tampil di sisi user.
            </p>
          )}
          <p className="text-12 text-teks-2">
            Menyembunyikan atau memunculkan ulasan otomatis menandai semua laporannya sudah
            ditinjau. Admin tidak bisa menghapus ulasan atau memblokir akun user.
          </p>
        </>
      )}
      {aksi.dialog && (
        <DialogAlasanSembunyikan
          judul="Sembunyikan ulasan ini?"
          penjelasan={PENJELASAN_SEMBUNYIKAN_ULASAN}
          pilihan={ALASAN_SEMBUNYIKAN_ULASAN}
          onBatal={aksi.tutupDialog}
          onKirim={aksi.kirimSembunyikan}
        />
      )}
    </aside>
  );
};

export default PanelLaporanUlasan;

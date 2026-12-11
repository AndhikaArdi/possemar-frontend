import Lencana from '@components/Lencana';
import MuatLagi from '@components/MuatLagi';
import KeadaanMuat from '@components/KeadaanMuat';
import { angka, tanggalPendek } from '@helpers/format';
import { angkaPerubahan, statusTempat } from '@helpers/pekerjaan';
import { STATUS_PEKERJAAN } from '@helpers/riwayat';
import { useRiwayatKantor } from '@hooks/data/admin/analitik';

const UKURAN_HALAMAN = 5;

// Run yang tidak selesai ditulis menurut status run ("Run gagal"); selesai menurut status tempat
const statusBaris = ({ pekerjaan, tempat }) =>
  pekerjaan.status === 'selesai'
    ? statusTempat(tempat)
    : {
        label: `Run ${(STATUS_PEKERJAAN[pekerjaan.status]?.label ?? pekerjaan.status).toLowerCase()}`,
        warna: STATUS_PEKERJAAN[pekerjaan.status]?.warna ?? 'abu',
      };

const sel = (n, selesai) => (selesai && n !== null && n !== undefined ? angka(n) : '–');

// "Riwayat data tempat ini" (2): hasil Perbarui Data per run dari A-27 (berkursor, 5 per muat).
// Tanggal run membuka detail run di Pembaruan Data › Riwayat (onBukaRun).
const RiwayatDataKantor = ({ id, onBukaRun }) => {
  const riwayat = useRiwayatKantor(id, { batas: UKURAN_HALAMAN });
  const daftar = riwayat.data?.daftar ?? [];
  return (
    <section
      aria-labelledby="judul-riwayat-kantor"
      className="flex flex-col gap-2 rounded-kotak border border-garis bg-putih p-5"
    >
      <div>
        <h2 id="judul-riwayat-kantor" className="text-17 font-extrabold">
          Riwayat data tempat ini
        </h2>
        <p className="text-13 text-teks-2">Hasil Perbarui Data per run</p>
      </div>
      {riwayat.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => riwayat.refetch()} />}
      {riwayat.isPending && <KeadaanMuat jenis="memuat" />}
      {riwayat.data && daftar.length === 0 && (
        <p className="text-14 text-teks-2">Belum pernah diperbarui lewat Perbarui Data.</p>
      )}
      {daftar.length > 0 && (
        <table className="w-full border-collapse text-13 tabular-nums">
          <caption className="sr-only">Riwayat data tempat ini</caption>
          <thead>
            <tr className="text-12 text-teks-2">
              <th scope="col" className="py-1.5 text-left font-bold">
                Run
              </th>
              <th scope="col" className="py-1.5 text-left font-bold">
                Status
              </th>
              <th scope="col" className="py-1.5 text-right font-bold">
                Baru
              </th>
              <th scope="col" className="py-1.5 text-right font-bold">
                Ubah
              </th>
              <th scope="col" className="py-1.5 text-right font-bold">
                Hilang
              </th>
            </tr>
          </thead>
          <tbody>
            {daftar.map((r) => {
              const status = statusBaris(r);
              const selesai = r.pekerjaan.status === 'selesai';
              const a = angkaPerubahan(r.tempat);
              return (
                <tr key={r.pekerjaan.id} className="border-t border-garis-pemisah">
                  <td className="py-2">
                    <button
                      type="button"
                      onClick={() => onBukaRun(r.pekerjaan.id)}
                      className="font-semibold text-sogan hover:underline"
                    >
                      {tanggalPendek(r.pekerjaan.mulai)}
                    </button>
                  </td>
                  <td className="py-2">
                    <Lencana warna={status.warna}>{status.label}</Lencana>
                  </td>
                  <td className="py-2 text-right">{sel(a.baru, selesai)}</td>
                  <td className="py-2 text-right">{sel(a.berubah, selesai)}</td>
                  <td className="py-2 text-right">{sel(a.hilang, selesai)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <MuatLagi
        adaLagi={riwayat.hasNextPage}
        memuat={riwayat.isFetchingNextPage}
        onMuat={() => riwayat.fetchNextPage()}
        label="Run sebelumnya"
      />
    </section>
  );
};

export default RiwayatDataKantor;

import { Link, useSearchParams } from 'react-router';
import Ikon from '@components/Ikon';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { jenisNotifikasi } from '@data/notifikasi';
import { waktuRelatif } from '@helpers/format';
import { pathInternal } from '@helpers/tautan';
import {
  useDaftarNotifikasi,
  useJumlahBelumDibaca,
  useTandaiNotifikasiDibaca,
  useTandaiSemuaNotifikasiDibaca,
} from '@hooks/data/notifikasi';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';

const KELAS_SARING =
  'min-h-10 rounded-full border px-3.5 text-14 font-bold aria-pressed:border-gelap ' +
  'aria-pressed:bg-gelap aria-pressed:text-putih border-garis-isian bg-putih hover:bg-gading ' +
  'aria-pressed:hover:bg-gelap';

const ItemNotifikasi = ({ notif, onBuka }) => {
  const baru = !notif.dibaca_pada;
  const jenis = jenisNotifikasi(notif.jenis);
  return (
    <li className="border-b border-garis-pemisah last:border-b-0">
      <Link
        to={pathInternal(notif.tautan, '/profil/notifikasi')}
        onClick={() => baru && onBuka(notif.id)}
        className={`flex items-start gap-3.5 px-5 py-4 text-teks hover:bg-gading ${baru ? 'bg-belum-dibaca' : 'bg-putih'}`}
      >
        <span
          aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-isian ${jenis.warna}`}
        >
          <Ikon nama={jenis.ikon} />
        </span>
        <span className="flex min-w-0 flex-auto flex-col gap-0.5">
          {baru && <span className="sr-only">Belum dibaca: </span>}
          <span className={`text-15 leading-[1.45] ${baru ? 'font-bold' : 'font-medium'}`}>
            {notif.isi}
          </span>
          <span className="text-13 text-teks-2">
            {waktuRelatif(notif.dibuat_pada)} · {jenis.tujuan}
          </span>
        </span>
        {baru && (
          <span aria-hidden="true" className="mt-1.5 size-2.5 shrink-0 rounded-full bg-badge" />
        )}
      </Link>
    </li>
  );
};

// Menu Notifikasi: semua notifikasi milik user, saring Semua/Belum dibaca (?saring=belum),
// tandai semua dibaca. Membuka satu notifikasi menandainya dibaca.
const Notifikasi = () => {
  const [cari, setCari] = useSearchParams();
  const hanyaBelum = cari.get('saring') === 'belum';
  const query = useDaftarNotifikasi({ batas: 20, belum_dibaca: hanyaBelum ? 1 : undefined });
  const jumlah = useJumlahBelumDibaca();
  const { mutate: tandai } = useTandaiNotifikasiDibaca();
  const tandaiSemua = useTandaiSemuaNotifikasiDibaca();
  const keadaan = useKeadaanMuat(query, { kosong: (d) => d.daftar.length === 0 });
  const belum = jumlah.data?.jumlah ?? 0;

  const saring = (nilai) =>
    setCari(nilai ? { saring: 'belum' } : {}, { replace: true, preventScrollReset: true });

  return (
    <section aria-labelledby="judul-notifikasi" className="flex max-w-[760px] flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 id="judul-notifikasi" className="mb-1.5 text-28 font-extrabold">
            Notifikasi
          </h1>
          <p className="text-14 text-teks-2">Kabar tentang laporan dan ulasan Anda sendiri.</p>
        </div>
        <Tombol
          varian="sekunder"
          aria-disabled={belum === 0}
          onClick={() => belum > 0 && tandaiSemua.mutate()}
          memproses={tandaiSemua.isPending}
        >
          Tandai semua dibaca
        </Tombol>
      </div>

      <div role="group" aria-label="Saring notifikasi" className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={!hanyaBelum}
          onClick={() => saring(false)}
          className={KELAS_SARING}
        >
          Semua
        </button>
        <button
          type="button"
          aria-pressed={hanyaBelum}
          onClick={() => saring(true)}
          className={KELAS_SARING}
        >
          Belum dibaca {belum > 0 && belum}
        </button>
      </div>

      {keadaan === 'siap' && (
        <ul className="overflow-hidden rounded-kartu border border-garis bg-putih">
          {query.data.daftar.map((n) => (
            <ItemNotifikasi key={n.id} notif={n} onBuka={tandai} />
          ))}
        </ul>
      )}
      {keadaan === 'kosong' && (
        <KeadaanMuat
          jenis="kosong"
          judul={hanyaBelum ? 'Semua notifikasi sudah dibaca' : 'Belum ada notifikasi'}
          pesan={
            hanyaBelum
              ? 'Notifikasi baru akan tampil di sini.'
              : 'Kabar muncul di sini bila tim membalas laporanmu atau ulasanmu disembunyikan/ditampilkan kembali.'
          }
        />
      )}
      {(keadaan === 'memuat' || keadaan === 'disiapkan' || keadaan === 'galat') && (
        <KeadaanMuat jenis={keadaan} baris={5} onCobaLagi={() => query.refetch()} />
      )}
      {keadaan === 'siap' && query.hasNextPage && (
        <Tombol
          varian="sekunder"
          onClick={() => query.fetchNextPage()}
          memproses={query.isFetchingNextPage}
          className="self-center"
        >
          Muat notifikasi lain
        </Tombol>
      )}
    </section>
  );
};

export default Notifikasi;

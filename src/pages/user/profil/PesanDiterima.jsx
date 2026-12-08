import { Link, useParams } from 'react-router';
import Ikon from '@components/Ikon';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { labelTopik } from '@data/laporan';
import { tanggalPendek } from '@helpers/format';
import { useDaftarPesan, useJumlahBelumDibaca } from '@hooks/data/notifikasi';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';
import { useSesiUserStore } from '@stores/sesiUser';
import SuratBalasan from './components/SuratBalasan';

const ItemSurat = ({ surat, terpilih }) => {
  const baru = !surat.dibaca;
  return (
    <li className="border-b border-garis-pemisah">
      <Link
        to={`/profil/pesan/${surat.id}`}
        aria-current={terpilih ? 'page' : undefined}
        className={`flex flex-col gap-1.5 px-4 py-3.5 text-teks hover:bg-gading ${terpilih ? 'bg-chip-aktif shadow-[inset_3px_0_0_var(--color-sogan)]' : baru ? 'bg-belum-dibaca' : 'bg-putih'}`}
      >
        <span className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-13 font-bold text-sogan">
            {baru && <span aria-hidden="true" className="size-[9px] rounded-full bg-badge" />}
            {baru && <span className="sr-only">Belum dibaca: </span>}
            Tim PosSemar
          </span>
          <span className="text-12 text-teks-2">{tanggalPendek(surat.dibuat_pada)}</span>
        </span>
        <span className={`text-15 ${baru ? 'font-extrabold' : 'font-semibold'}`}>
          {surat.judul}
        </span>
        <span className="truncate text-13 text-teks-2">{surat.cuplikan}</span>
        <span className="self-start rounded-full bg-garis-pemisah px-2 py-0.5 text-12 font-semibold text-teks-isi">
          {surat.nomor_tiket} · {labelTopik(surat.topik) ?? surat.topik}
        </span>
      </Link>
    </li>
  );
};

// Menu Pesan diterima seperti kotak surat. ≥ 1280 px: daftar di kiri, isi di kanan. Lebih
// sempit: daftar dulu; /profil/pesan/:balasanId menampilkan isi surat saja dengan tombol kembali.
const PesanDiterima = () => {
  const { balasanId } = useParams();
  const pengguna = useSesiUserStore((s) => s.pengguna);
  const jumlah = useJumlahBelumDibaca();
  const query = useDaftarPesan({ batas: 20 });
  const keadaan = useKeadaanMuat(query, { kosong: (d) => d.daftar.length === 0 });
  const terpilih = balasanId ? Number(balasanId) : null;

  return (
    <section aria-labelledby="judul-pesan" className="flex max-w-[1140px] flex-col gap-5">
      <div>
        <h1 id="judul-pesan" className="mb-1.5 text-28 font-extrabold">
          Pesan diterima
        </h1>
        <p className="text-14 text-teks-2">
          Balasan dari Tim PosSemar atas laporan dan saran yang Anda kirim. Pesan hanya bisa dibaca,
          tidak bisa dibalas.
        </p>
      </div>

      {keadaan === 'kosong' && !terpilih && (
        <KeadaanMuat
          jenis="kosong"
          judul="Belum ada pesan"
          pesan="Balasan tim atas Laporan & Saran yang kamu kirim akan tampil di sini."
          aksi={
            <Tombol varian="sekunder" ke="/laporan-saran">
              Laporan &amp; Saran
            </Tombol>
          }
        />
      )}
      {(keadaan === 'memuat' || keadaan === 'disiapkan' || keadaan === 'galat') && !terpilih && (
        <KeadaanMuat jenis={keadaan} baris={4} onCobaLagi={() => query.refetch()} />
      )}

      {(keadaan === 'siap' || terpilih) && (
        <div className="flex overflow-hidden rounded-kartu border border-garis bg-putih">
          <section
            aria-label="Kotak pesan"
            className={`min-w-0 flex-col xl:flex xl:w-[380px] xl:shrink-0 xl:border-r xl:border-garis ${terpilih ? 'hidden' : 'flex w-full'}`}
          >
            <p className="flex justify-between border-b border-garis px-4 py-3 text-13 text-teks-2">
              <span>Kotak pesan</span>
              <span>
                <strong className="text-peringatan-teks">{jumlah.data?.jumlah_pesan ?? 0}</strong>{' '}
                belum dibaca
              </span>
            </p>
            {keadaan === 'siap' ? (
              <ul>
                {query.data.daftar.map((s) => (
                  <ItemSurat key={s.id} surat={s} terpilih={s.id === terpilih} />
                ))}
              </ul>
            ) : (
              <KeadaanMuat jenis={keadaan} baris={3} onCobaLagi={() => query.refetch()} />
            )}
            {keadaan === 'siap' && query.hasNextPage && (
              <Tombol
                varian="sekunder"
                onClick={() => query.fetchNextPage()}
                memproses={query.isFetchingNextPage}
                className="m-4 self-center"
              >
                Muat pesan lain
              </Tombol>
            )}
          </section>

          <div className={`min-w-0 flex-1 flex-col xl:flex ${terpilih ? 'flex' : 'hidden'}`}>
            {terpilih && (
              <Link
                to="/profil/pesan"
                className="flex min-h-11 items-center gap-1.5 border-b border-garis-pemisah px-4 text-14 font-bold hover:text-sogan xl:hidden"
              >
                <Ikon nama="kembali" ukuran={18} />
                Kembali ke daftar pesan
              </Link>
            )}
            {terpilih ? (
              <SuratBalasan
                key={terpilih}
                balasanId={terpilih}
                namaPenerima={pengguna?.nama_tampilan}
              />
            ) : (
              <p className="m-auto p-8 text-center text-14 text-teks-2">
                Pilih pesan di kiri untuk membacanya.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default PesanDiterima;

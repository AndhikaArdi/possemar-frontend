import ChipAspek from '@admin/components/ChipAspek';
import Bintang from '@components/Bintang';
import Lencana from '@components/Lencana';
import MuatLagi from '@components/MuatLagi';
import { tanggalPendek } from '@helpers/format';
import { LABEL_SUMBER_ULASAN, LENCANA_TAMPIL } from '@helpers/jelajahUlasan';

const KOLOM = 'grid-cols-[5.75rem_9.5rem_minmax(0,1fr)_6.5rem]';

// Daftar Jelajah Ulasan (3; kanvas): tiap baris = tombol (aria-pressed) yang membuka panel
// detail. Kolom: tanggal, kantor pos (sumber · bintang), cuplikan + chip aspek berwarna
// sentimen, status. Cuplikan dirender sebagai teks. 50 per muat (A-40).
const DaftarUlasanJelajah = ({ daftar, terbuka, onBuka, adaLagi, memuat, onMuat }) => (
  <section
    aria-label="Daftar ulasan"
    className="min-w-0 flex-[1_1_560px] overflow-hidden rounded-kotak border border-garis bg-putih"
  >
    <div className="overflow-x-auto">
      <div className="min-w-[620px]">
        <div
          aria-hidden="true"
          className={`grid ${KOLOM} gap-3 border-b border-garis bg-gading px-4 py-2.5 text-12 font-bold text-teks-2`}
        >
          <span>Tanggal</span>
          <span>Kantor pos</span>
          <span>Ulasan dan label</span>
          <span>Status</span>
        </div>
        {daftar.length === 0 ? (
          <p className="px-4 py-8 text-center text-14 text-teks-2">
            Tidak ada ulasan yang cocok dengan filter ini.
          </p>
        ) : (
          <ul>
            {daftar.map((u) => {
              const aktif = u.id === terbuka;
              const status = LENCANA_TAMPIL[u.status_tampil] ?? LENCANA_TAMPIL.tampil;
              return (
                <li key={u.id}>
                  <button
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => onBuka(u.id)}
                    className={`grid w-full ${KOLOM} gap-3 border-b border-garis-pemisah px-4 py-3.5 text-left ${aktif ? 'bg-terpilih' : 'hover:bg-gading'}`}
                  >
                    <span className="text-13 text-teks-isi">
                      <time dateTime={u.tanggal_ulasan}>{tanggalPendek(u.tanggal_ulasan)}</time>
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <strong className="text-14">{u.kantor.nama}</strong>
                      <span className="flex flex-wrap items-center gap-1 text-12 text-teks-2">
                        {LABEL_SUMBER_ULASAN[u.sumber] ?? u.sumber}
                        {u.rating !== null && (
                          <>
                            {' · '}
                            <Bintang nilai={u.rating} ukuran="kecil" />
                          </>
                        )}
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-col gap-1.5">
                      <span className="line-clamp-2 text-14 leading-[21px]">
                        {u.cuplikan ?? <em className="text-teks-2">(hanya bintang, tanpa teks)</em>}
                      </span>
                      <span className="flex flex-wrap gap-1.5">
                        {u.aspek.length > 0 ? (
                          u.aspek.map((a) => (
                            <ChipAspek key={a.aspek} aspek={a.aspek} sentimen={a.sentimen} />
                          ))
                        ) : (
                          <ChipAspek tanpaAspek />
                        )}
                      </span>
                    </span>
                    <span className="flex flex-col items-start gap-1">
                      <Lencana warna={status.warna}>{status.label}</Lencana>
                      {u.perlu_tinjau && <Lencana warna="kuning">Perlu ditinjau</Lencana>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
    {adaLagi && (
      <div className="p-3.5">
        <MuatLagi adaLagi memuat={memuat} onMuat={onMuat} label="Muat 50 ulasan berikutnya" />
      </div>
    )}
  </section>
);

export default DaftarUlasanJelajah;

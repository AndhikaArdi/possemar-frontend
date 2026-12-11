import KeadaanMuat from '@components/KeadaanMuat';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { pesanGalat } from '@helpers/notifikasi';
import { LANGKAH_TAMBAH, langkahTambah } from '@helpers/tambahKantor';
import { useDetailPekerjaan } from '@hooks/data/admin/pekerjaan';
import IsiPlaceId from './IsiPlaceId';
import KemajuanTambah from './KemajuanTambah';
import PratinjauTambah from './PratinjauTambah';

const POSISI = { isi: 0, berjalan: 1, pratinjau: 2, simpan: 3, berakhir: 1 };
const KAKI = '-mx-[22px] flex flex-wrap justify-end gap-2.5 border-t border-garis px-[22px] pt-3.5';

const Tahapan = ({ langkah }) => {
  const pos = POSISI[langkah] ?? 0;
  return (
    <ol aria-label="Langkah tambah kantor pos" className="grid grid-cols-4 gap-2">
      {LANGKAH_TAMBAH.map((l, i) => {
        const garis = i < pos ? 'bg-data-positif' : i === pos ? 'bg-oker' : 'bg-garis';
        return (
          <li
            key={l.kunci}
            aria-current={i === pos ? 'step' : undefined}
            className="flex flex-col gap-1.5"
          >
            <span aria-hidden="true" className={`h-1 rounded-sm ${garis}`} />
            <span className={`text-13 font-bold ${i <= pos ? 'text-teks' : 'text-teks-2'}`}>
              {i + 1} · {l.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

// Dialog Tambah kantor pos (A8; fitur_admin_kantor_pos.md 4): Place ID → run Apify kecil →
// pratinjau → simpan. pekerjaanId null = langkah isi; selain itu langkah mengikuti status
// pekerjaan `tambah_kantor` (A-77), jadi dialog bisa ditutup lalu dibuka ulang dari URL. Dialog
// tidak dipasang ulang saat id berganti (baru → id), agar fokus dan lapisan tidak berkedip.
const DialogTambahKantor = ({
  pekerjaanId,
  placeIdAda,
  onMulai,
  onTutup,
  onBaru,
  onBukaAnalisis,
}) => {
  const detail = useDetailPekerjaan(pekerjaanId);
  const p = detail.data;
  const bukanTambah = p && p.jenis !== 'tambah_kantor';
  const langkah = pekerjaanId === null ? 'isi' : p && !bukanTambah ? langkahTambah(p) : null;

  return (
    <Modal
      terbuka
      onTutup={onTutup}
      judul="Tambah kantor pos"
      lebar="lebar"
      tutupSaatKlikLuar={false}
    >
      {langkah && <Tahapan langkah={langkah} />}
      {pekerjaanId !== null && detail.isPending && <KeadaanMuat jenis="memuat" />}
      {detail.isError && (
        <KeadaanMuat
          jenis="galat"
          pesan={pesanGalat(detail.error)}
          onCobaLagi={() => detail.refetch()}
        />
      )}
      {bukanTambah && <p className="text-14 text-teks-2">Pekerjaan ini bukan Tambah kantor pos.</p>}
      {langkah === 'isi' && (
        <IsiPlaceId placeIdAda={placeIdAda} onMulai={onMulai} onTutup={onTutup} />
      )}
      {langkah === 'berjalan' && (
        <KemajuanTambah pekerjaan={p} diperbaruiPada={detail.dataUpdatedAt} onTutup={onTutup} />
      )}
      {langkah === 'pratinjau' && (
        <PratinjauTambah key={p.id} pekerjaanId={p.id} onTutup={onTutup} />
      )}
      {langkah === 'simpan' && (
        <>
          <div className="flex flex-col gap-2 text-14 text-teks-isi">
            <p className="font-bold text-teks">
              ✓ {p.ringkasan?.nama ?? 'Kantor pos'} disimpan sebagai kantor pos baru dengan target
              scraping aktif.
            </p>
            <p>
              Review kantor pos ini belum dianalisis. Jalankan Update Analisis agar skor aspeknya
              ikut tampil.
            </p>
          </div>
          <div className={KAKI}>
            <Tombol varian="sekunder" onClick={onTutup}>
              Tutup
            </Tombol>
            <Tombol onClick={onBukaAnalisis}>Buka Update Analisis</Tombol>
          </div>
        </>
      )}
      {langkah === 'berakhir' && (
        <>
          <p role="status" className="text-14 text-teks-isi">
            {p.status === 'gagal' ? `${p.pesan_error ?? 'Run gagal.'} ` : 'Run ini dibatalkan. '}
            Kantor pos tidak disimpan.
          </p>
          <div className={KAKI}>
            <Tombol varian="sekunder" onClick={onTutup}>
              Tutup
            </Tombol>
            <Tombol onClick={onBaru}>Tambah dengan Place ID lain</Tombol>
          </div>
        </>
      )}
      {(bukanTambah || detail.isError) && (
        <div className={KAKI}>
          <Tombol varian="sekunder" onClick={onTutup}>
            Tutup
          </Tombol>
        </div>
      )}
    </Modal>
  );
};

export default DialogTambahKantor;

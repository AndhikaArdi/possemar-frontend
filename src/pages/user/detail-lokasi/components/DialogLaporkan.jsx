import { useEffect, useId, useRef, useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { BATAS } from '@data/batas';
import { ALASAN_LAPORAN_ULASAN, JENIS_LAPORAN_TEMPAT } from '@data/laporan';
import { pesanTerlaluSering } from '@helpers/batasFrekuensi';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import { galatIsianServer, periksaTeks } from '@helpers/validasi';
import { useLaporkanTempat, useLaporkanUlasan } from '@hooks/data/ulasan';

const MODE = {
  ulasan: {
    judul: 'Laporkan ulasan',
    pengantar: 'Ulasan dari',
    legenda: 'Alasan',
    pilihan: ALASAN_LAPORAN_ULASAN,
    kunci: 'alasan',
    belumDipilih: 'Pilih alasan laporan.',
    batas: 'laporanUlasan',
    hilang: 'Ulasan ini tidak tersedia lagi.',
    catatan: 'Laporan hanya dibaca admin PosSemar. Ulasan tidak langsung disembunyikan.',
  },
  tempat: {
    judul: 'Laporkan data tempat',
    pengantar: 'Kantor pos',
    legenda: 'Yang salah',
    pilihan: JENIS_LAPORAN_TEMPAT,
    kunci: 'jenis',
    belumDipilih: 'Pilih jenis laporan.',
    batas: 'laporanTempat',
    hilang: 'Kantor pos ini tidak tersedia lagi.',
    catatan: 'Laporan hanya dibaca admin PosSemar.',
  },
};

// Dialog laporan satu arah: ulasan (pilih alasan) atau data tempat (pilih jenis + keterangan).
// sasaran: {id, nama}. onTerkirim dipanggil bila laporan tersimpan, juga bila sudah pernah
// dilaporkan (409). Setelah 409, 429, atau sasaran hilang, hanya tombol Tutup yang tersisa.
const DialogLaporkan = ({ mode, sasaran, onTutup, onTerkirim }) => {
  const m = MODE[mode];
  const ulasan = useLaporkanUlasan();
  const tempat = useLaporkanTempat();
  const mutasi = mode === 'ulasan' ? ulasan : tempat;
  const [pilihan, setPilihan] = useState(null);
  const [isi, setIsi] = useState('');
  const [galat, setGalat] = useState({});
  const [galatUmum, setGalatUmum] = useState(null);
  const [pesanAkhir, setPesanAkhir] = useState(null);
  const refTutup = useRef(null);
  const nama = useId();
  const idGalatPilihan = `${nama}-galat`;

  useEffect(() => {
    if (pesanAkhir) refTutup.current?.focus();
  }, [pesanAkhir]);

  const tanganiGalat = (g) => {
    if (g?.kode === 'SUDAH_ADA') {
      setPesanAkhir('Kamu sudah melaporkan ulasan ini.');
      onTerkirim?.();
    } else if (g?.kode === 'TERLALU_SERING') {
      setPesanAkhir(pesanTerlaluSering(m.batas));
    } else if (g?.kode === 'TIDAK_DITEMUKAN' || g?.kode === 'TIDAK_TERSEDIA') {
      setPesanAkhir(m.hilang);
    } else if (g?.kode === 'VALIDASI_GAGAL') {
      const dariServer = galatIsianServer(g);
      setGalat({ pilihan: dariServer[m.kunci], isi: dariServer.isi });
    } else {
      setGalatUmum(pesanGalat(g));
    }
  };

  const kirim = async (e) => {
    e.preventDefault();
    const baru = {
      pilihan: pilihan ? undefined : m.belumDipilih,
      isi: mode === 'tempat' ? (periksaTeks(isi, BATAS.isiLaporanTempat) ?? undefined) : undefined,
    };
    setGalat(baru);
    setGalatUmum(null);
    if (baru.pilihan || baru.isi) return;

    const keterangan = isi.trim();
    try {
      if (mode === 'ulasan') {
        await ulasan.mutateAsync({ id: sasaran.id, alasan: pilihan });
      } else {
        await tempat.mutateAsync({
          kantorId: sasaran.id,
          jenis: pilihan,
          ...(keterangan ? { isi: keterangan } : {}),
        });
      }
      beritahu.berhasil('Terima kasih, laporan terkirim.');
      onTerkirim?.();
      onTutup();
    } catch (g) {
      tanganiGalat(g);
    }
  };

  const jumlahHuruf = Array.from(isi).length;

  return (
    <Modal terbuka onTutup={onTutup} judul={m.judul}>
      <form noValidate onSubmit={kirim} className="flex flex-col gap-4">
        <p className="text-14 text-teks-2">
          {m.pengantar} <strong className="text-teks">{sasaran.nama}</strong>
        </p>

        <fieldset
          disabled={pesanAkhir !== null}
          aria-describedby={galat.pilihan ? idGalatPilihan : undefined}
          className="flex flex-col gap-2"
        >
          <legend className="mb-1 text-13 font-bold">
            {m.legenda}
            <span aria-hidden="true" className="text-bahaya">
              {' '}
              *
            </span>
          </legend>
          {m.pilihan.map((p) => (
            <label
              key={p.kode}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-isian border px-3.5 text-15 ${pilihan === p.kode ? 'border-sogan bg-terpilih' : 'border-garis-isian bg-putih hover:bg-gading'}`}
            >
              <input
                type="radio"
                name={nama}
                value={p.kode}
                checked={pilihan === p.kode}
                onChange={() => setPilihan(p.kode)}
                className="size-4 accent-sogan"
              />
              {p.label}
            </label>
          ))}
          {galat.pilihan && (
            <p id={idGalatPilihan} className="text-13 font-semibold text-bahaya">
              {galat.pilihan}
            </p>
          )}
        </fieldset>

        {mode === 'tempat' && (
          <IsianTeks
            multiBaris
            label="Keterangan (boleh kosong)"
            value={isi}
            onChange={(e) => setIsi(e.target.value)}
            galat={galat.isi}
            keterangan={`${jumlahHuruf}/${BATAS.isiLaporanTempat.maks} karakter`}
            rows={3}
            disabled={pesanAkhir !== null}
          />
        )}

        <p className="text-13 text-teks-2">{m.catatan}</p>

        {pesanAkhir && (
          <p role="alert" className="text-14 font-semibold text-bahaya">
            {pesanAkhir}
          </p>
        )}
        {galatUmum && (
          <p role="alert" className="text-14 font-semibold text-bahaya">
            {galatUmum}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2.5">
          {pesanAkhir ? (
            <Tombol ref={refTutup} onClick={onTutup}>
              Tutup
            </Tombol>
          ) : (
            <>
              <Tombol varian="sekunder" onClick={onTutup} disabled={mutasi.isPending}>
                Batal
              </Tombol>
              <Tombol type="submit" memproses={mutasi.isPending}>
                Kirim laporan
              </Tombol>
            </>
          )}
        </div>
      </form>
    </Modal>
  );
};

export default DialogLaporkan;

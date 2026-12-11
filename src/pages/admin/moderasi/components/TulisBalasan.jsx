import { useRef, useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Tombol from '@components/Tombol';
import { BATAS } from '@data/batas';
import { labelTopik } from '@data/laporan';
import { isiTemplate, judulBawaan, POLA_KURUNG, TEMPLATE_BALASAN } from '@data/templateBalasan';
import { tanggalPanjang } from '@helpers/format';
import { pesanGalat } from '@helpers/notifikasi';
import { galatIsianServer, periksaTeks } from '@helpers/validasi';
import { useBalasLaporanSaran } from '@hooks/data/admin/laporan';

const panjang = (teks) => Array.from(teks).length;

// "Tulis balasan" satu tiket Laporan & Saran (2.3; A-53 dengan Idempotency-Key). Template mengisi
// Judul dan isi ({nama}, {tanggal}, {hal}); Hal bawaan = topik huruf kecil. "Kirim balasan"
// nonaktif bila isi < 10 karakter, masih ada [ … ], atau sedang mengirim; dua klik cepat tetap
// satu balasan (tombol nonaktif + penjaga + kunci idempoten yang sama). tiket = A-52.
const TulisBalasan = ({ tiket }) => {
  const balas = useBalasLaporanSaran();
  const topik = labelTopik(tiket.topik) ?? tiket.topik;
  const [hal, setHal] = useState(topik.toLowerCase());
  const [judul, setJudul] = useState(null);
  const [isi, setIsi] = useState('');
  const [template, setTemplate] = useState(null);
  const [galat, setGalat] = useState({});
  const [galatUmum, setGalatUmum] = useState(null);
  const [terkirim, setTerkirim] = useState(false);
  const [hilang, setHilang] = useState(false);
  const sedang = useRef(false);
  const nama = tiket.pelapor.nama_tampilan;
  const judulTampil = judul ?? judulBawaan(hal.trim());
  const adaKurung = POLA_KURUNG.test(isi) || POLA_KURUNG.test(judulTampil);
  const bisaKirim =
    !hilang && !balas.isPending && panjang(isi.trim()) >= BATAS.isiBalasan.min && !adaKurung;

  const pakaiTemplate = (t) => {
    const isian = { nama, tanggal: tanggalPanjang(tiket.dibuat_pada), hal: hal.trim() };
    setTemplate(t.kode);
    setJudul(t.judul);
    setIsi(isiTemplate(t.isi, isian));
    setTerkirim(false);
  };

  const kosongkan = () => {
    setTemplate(null);
    setJudul(null);
    setIsi('');
    setGalat({});
  };

  const kirim = async (e) => {
    e.preventDefault();
    if (sedang.current || !bisaKirim) return;
    const baru = {
      hal: periksaTeks(hal, { ...BATAS.halBalasan, wajib: true }) ?? undefined,
      judul: periksaTeks(judulTampil, { ...BATAS.judulBalasan, wajib: true }) ?? undefined,
      isi: periksaTeks(isi, { ...BATAS.isiBalasan, wajib: true }) ?? undefined,
    };
    setGalat(baru);
    setGalatUmum(null);
    if (baru.hal || baru.judul || baru.isi) return;
    sedang.current = true;
    try {
      await balas.mutateAsync({ id: tiket.id, judul: judulTampil.trim(), isi: isi.trim() });
      kosongkan();
      setTerkirim(true);
    } catch (g) {
      if (g?.kode === 'VALIDASI_GAGAL') {
        const s = galatIsianServer(g);
        setGalat({ judul: s.judul, isi: s.isi });
      } else if (g?.kode === 'TIDAK_DITEMUKAN') {
        setHilang(true);
        setGalatUmum('Laporan ini sudah tidak ada.');
      } else {
        setGalatUmum(pesanGalat(g));
      }
    } finally {
      sedang.current = false;
    }
  };

  return (
    <form
      noValidate
      onSubmit={kirim}
      aria-labelledby="judul-tulis-balasan"
      className="flex flex-col gap-3 border-t border-garis bg-gading px-5 py-4"
    >
      {terkirim && (
        <p role="status" className="rounded-isian bg-info px-3 py-2 text-13 text-info-teks-2">
          Balasan terkirim. {nama} mendapat notifikasi dan bisa membacanya di{' '}
          <strong>Pesan diterima</strong>.
        </p>
      )}
      <h3 id="judul-tulis-balasan" className="text-15 font-extrabold">
        Tulis balasan
      </h3>
      <div role="group" aria-label="Template" className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-13 font-bold">Template</span>
        {TEMPLATE_BALASAN.map((t) => (
          <Tombol
            key={t.kode}
            varian="sekunder"
            ukuran="kecil"
            aria-pressed={template === t.kode}
            className={template === t.kode ? 'border-sogan bg-terpilih text-sogan' : ''}
            onClick={() => pakaiTemplate(t)}
            disabled={hilang}
          >
            {t.label}
          </Tombol>
        ))}
      </div>
      <IsianTeks
        label="Hal"
        value={hal}
        onChange={(e) => setHal(e.target.value)}
        galat={galat.hal}
        keterangan="Ringkasan singkat untuk {hal} di template dan judul bawaan"
        disabled={hilang}
      />
      <IsianTeks
        label="Judul"
        value={judulTampil}
        onChange={(e) => setJudul(e.target.value)}
        galat={galat.judul}
        disabled={hilang}
      />
      <IsianTeks
        multiBaris
        rows={8}
        label={`Isi balasan untuk ${nama}`}
        placeholder="Pilih template di atas atau tulis balasan sendiri"
        value={isi}
        onChange={(e) => {
          setIsi(e.target.value);
          setTerkirim(false);
        }}
        galat={galat.isi}
        keterangan={`${panjang(isi)} / ${BATAS.isiBalasan.maks}`}
        disabled={hilang}
      />
      {adaKurung && (
        <p role="alert" className="rounded-isian bg-kuning px-3 py-2 text-13 text-kuning-teks">
          Lengkapi dulu bagian dalam tanda <strong>[ … ]</strong> sebelum mengirim.
        </p>
      )}
      <p className="text-12 leading-normal text-teks-2">
        Dikirim atas nama <strong>Tim PosSemar</strong>; nama Anda tercatat di Riwayat Balasan dan
        Log Aktivitas. User hanya bisa membaca, tidak bisa membalas. Balasan tidak bisa diubah
        setelah dikirim.
      </p>
      <p className="rounded-isian border border-garis bg-putih px-3 py-2 text-12 leading-normal text-teks-isi">
        <strong>Pratinjau notifikasi user:</strong> “Tim PosSemar membalas laporan Anda tentang{' '}
        <em>{topik}</em>.” → membuka pesan ini di Pesan diterima.
      </p>
      {galatUmum && (
        <p role="alert" className="text-14 font-semibold text-bahaya">
          {galatUmum}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2.5">
        <Tombol varian="sekunder" onClick={kosongkan} disabled={balas.isPending || hilang}>
          Kosongkan
        </Tombol>
        <Tombol type="submit" disabled={!bisaKirim} memproses={balas.isPending}>
          Kirim balasan
        </Tombol>
      </div>
    </form>
  );
};

export default TulisBalasan;

import { useRef, useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Tombol from '@components/Tombol';
import { BATAS } from '@data/batas';
import { usd } from '@helpers/format';
import { pesanGalat } from '@helpers/notifikasi';
import { LABEL_JENIS_PEKERJAAN } from '@helpers/pekerjaan';
import { BATAS_BIAYA_TAMBAH_USD, bacaMasukanTambah, TEKS_SUDAH_ADA } from '@helpers/tambahKantor';
import { galatIsianServer } from '@helpers/validasi';
import { useTambahKantor } from '@hooks/data/admin/kantorPos';

const TEKS_KOSONG = 'Isi Place ID atau tautan Google Maps.';

// Langkah 1 Tambah kantor pos: Place ID atau tautan Google Maps (fitur_admin_kantor_pos.md 4
// no. 1). Format dan tautan tanpa Place ID ditolak di sini tanpa request; A-65 bertanda IK.
// onMulai(idPekerjaan) setelah 202.
const IsiPlaceId = ({ placeIdAda, onMulai, onTutup }) => {
  const tambah = useTambahKantor();
  const [teks, setTeks] = useState('');
  const [dicoba, setDicoba] = useState(false);
  const [galatServer, setGalatServer] = useState(null);
  const [galatUmum, setGalatUmum] = useState(null);
  const sedang = useRef(false);

  const hasil = bacaMasukanTambah(teks, placeIdAda);
  const galatLokal = teks.trim() === '' ? TEKS_KOSONG : hasil.galat;
  const galat = galatServer ?? (dicoba ? galatLokal : null);

  const kirim = async (e) => {
    e.preventDefault();
    setDicoba(true);
    if (!hasil.badan || sedang.current) return;
    sedang.current = true;
    setGalatUmum(null);
    try {
      const { data } = await tambah.mutateAsync(hasil.badan);
      onMulai(data.id);
    } catch (g) {
      if (g?.kode === 'VALIDASI_GAGAL') {
        const isian = galatIsianServer(g);
        setGalatServer(isian.place_id ?? isian.tautan ?? pesanGalat(g));
      } else if (g?.kode === 'SUDAH_ADA') {
        setGalatServer(TEKS_SUDAH_ADA);
      } else if (g?.kode === 'PEKERJAAN_BERJALAN') {
        const jenis = g.rincian?.pekerjaan?.jenis;
        setGalatUmum(
          `${LABEL_JENIS_PEKERJAAN[jenis] ?? 'Pekerjaan lain'} sedang berjalan. Tunggu sampai selesai.`,
        );
      } else {
        setGalatUmum(pesanGalat(g));
      }
    } finally {
      sedang.current = false;
    }
  };

  return (
    <form noValidate onSubmit={kirim} className="flex flex-col gap-3">
      <IsianTeks
        label="Place ID atau tautan Google Maps"
        value={teks}
        maxLength={BATAS.placeIdAtauTautan.maks}
        autoComplete="off"
        spellCheck={false}
        data-fokus-awal
        galat={galat}
        onChange={(e) => {
          setTeks(e.target.value);
          setGalatServer(null);
          setGalatUmum(null);
        }}
      />
      {!galat && hasil.badan && (
        <p className="text-13 text-info-teks-2" aria-live="polite">
          ✓ Format benar (27 karakter, berawalan {hasil.placeId.slice(0, 4)}) · belum ada di daftar
          target
        </p>
      )}
      <div className="rounded-isian border border-pengganti bg-gading px-3.5 py-3 text-13 leading-relaxed text-teks-isi">
        Backend menjalankan <strong>run Apify kecil</strong> untuk satu Place ID ini (input sama
        dengan Perbarui Data, maks. 500 ulasan terbaru).
        <br />
        Batas biaya run: <strong>{usd(BATAS_BIAYA_TAMBAH_USD)}</strong> · biasanya selesai 1–3 menit
        · hasil tidak disimpan sebelum Anda menyetujui pratinjau.
        <br />
        Selama berjalan, Perbarui Data dan Update Analisis tidak bisa dimulai.
      </div>
      {galatUmum && (
        <p role="alert" className="text-14 font-semibold text-bahaya">
          {galatUmum}
        </p>
      )}
      <div className="-mx-[22px] flex justify-end gap-2.5 border-t border-garis px-[22px] pt-3.5">
        <Tombol varian="sekunder" onClick={onTutup}>
          Batal
        </Tombol>
        <Tombol type="submit" memproses={tambah.isPending}>
          Jalankan run Apify
        </Tombol>
      </div>
    </form>
  );
};

export default IsiPlaceId;

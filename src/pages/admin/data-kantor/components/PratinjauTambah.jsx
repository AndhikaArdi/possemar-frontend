import { useRef, useState } from 'react';
import KeadaanMuat from '@components/KeadaanMuat';
import KolomPilihan from '@components/KolomPilihan';
import Tombol from '@components/Tombol';
import { KECAMATAN, cariKecamatan } from '@data/kecamatan';
import { angka, usd } from '@helpers/format';
import { ringkasTeksJam } from '@helpers/kantorTarget';
import { beritahu, konfirmasi, pesanGalat } from '@helpers/notifikasi';
import { useBatalkanPekerjaan } from '@hooks/data/admin/pekerjaan';
import { usePratinjauTambah, useSimpanTambah } from '@hooks/data/admin/kantorPos';
import { useBatasKecamatan } from '@hooks/useBatasKecamatan';
import PetaTitik from './PetaTitik';

const LENCANA = 'rounded-full px-2 py-0.5 text-12 font-bold';

// Langkah 3 Tambah kantor pos: pratinjau dari pekerjaan.ringkasan (A-66), bisa dibuka ulang
// selama belum disimpan/dibatalkan (fitur_admin_kantor_pos.md 4 no. 5–6). Kecamatan awal =
// hasil pencocokan titik di backend. Simpan = A-67; Batalkan = A-78 (tercatat "dibatalkan").
const PratinjauTambah = ({ pekerjaanId, onTutup }) => {
  const pratinjau = usePratinjauTambah(pekerjaanId);
  const simpan = useSimpanTambah();
  const batal = useBatalkanPekerjaan();
  const batas = useBatasKecamatan();
  const [dipilih, setDipilih] = useState(undefined); // undefined = pakai saran backend
  const [galat, setGalat] = useState(null);
  const sedang = useRef(false);

  if (pratinjau.isPending) return <KeadaanMuat jenis="memuat" />;
  if (pratinjau.isError) {
    return (
      <KeadaanMuat
        jenis="galat"
        pesan={pesanGalat(pratinjau.error)}
        onCobaLagi={() => pratinjau.refetch()}
      />
    );
  }

  const d = pratinjau.data;
  const saran = d.kecamatan_saran_id;
  const kec = dipilih === undefined ? saran : dipilih;
  const pilihan = [
    ...KECAMATAN.map((k) => ({
      nilai: String(k.id),
      label: k.id === saran ? `${k.nama} (cocok dari titik)` : k.nama,
    })),
    { nilai: '', label: 'Tanpa kecamatan' },
  ];
  const teksJam = ringkasTeksJam(d.jam_operasional_teks);

  const jaga = async (kerja) => {
    if (sedang.current) return;
    sedang.current = true;
    setGalat(null);
    try {
      await kerja();
    } catch (g) {
      setGalat(pesanGalat(g));
    } finally {
      sedang.current = false;
    }
  };

  const kirimSimpan = () =>
    jaga(async () => {
      await simpan.mutateAsync({ pekerjaanId, kecamatan_id: kec ?? null });
      beritahu.berhasil(`${d.nama} disimpan sebagai kantor pos.`);
    });

  const batalkan = () =>
    jaga(async () => {
      const ya = await konfirmasi({
        judul: 'Batalkan hasil run ini?',
        teks: 'Kantor pos tidak disimpan dan run tercatat di Riwayat sebagai dibatalkan. Biaya run tetap terpakai.',
        ya: 'Batalkan hasil',
        batal: 'Kembali',
        bahaya: true,
      });
      if (!ya) return;
      await batal.mutateAsync({ id: pekerjaanId });
      beritahu.info(`${d.nama} tidak disimpan.`);
      onTutup();
    });

  return (
    <>
      <div className="flex flex-wrap gap-[18px]">
        <dl className="grid flex-[1_1_340px] grid-cols-[130px_minmax(0,1fr)] content-start gap-x-2.5 gap-y-2 text-14">
          <dt className="text-teks-2">Nama</dt>
          <dd className="font-extrabold">{d.nama}</dd>
          <dt className="text-teks-2">Place ID</dt>
          <dd className="font-mono text-13 break-all">{d.place_id}</dd>
          <dt className="text-teks-2">Alamat</dt>
          <dd>{d.alamat ?? '–'}</dd>
          <dt className="text-teks-2">Kategori</dt>
          <dd className="flex flex-wrap items-center gap-1.5">
            {d.kategori}
            {d.bukan_kantor_pos ? (
              <span className={`${LENCANA} bg-kuning text-kuning-teks`}>
                ⚠ bukan Kantor Pos, periksa sebelum menyimpan
              </span>
            ) : (
              <span className={`${LENCANA} bg-info text-info-teks-2`}>✓ sesuai</span>
            )}
          </dd>
          <dt className="text-teks-2">Ulasan</dt>
          <dd>
            {angka(d.jumlah_ulasan_google)} di Google · {angka(d.ulasan_terambil)} terambil
          </dd>
          <dt className="text-teks-2">Jam operasional</dt>
          <dd>
            {teksJam || '–'} ·{' '}
            {d.jam_operasional ? (
              <span className="text-info-teks-2">terbaca</span>
            ) : (
              <span className="text-kuning-teks">gagal diparse</span>
            )}
          </dd>
        </dl>
        <div className="flex flex-[1_1_260px] flex-col gap-2">
          <PetaTitik
            lat={d.lat}
            lng={d.lng}
            kodeKecamatan={cariKecamatan(kec)?.kode ?? null}
            batas={batas.data}
            tinggi="h-[150px]"
          />
          <KolomPilihan
            label="Kecamatan"
            pilihan={pilihan}
            value={kec === null || kec === undefined ? '' : String(kec)}
            onChange={(e) => setDipilih(e.target.value ? Number(e.target.value) : null)}
          />
        </div>
      </div>
      <p className="rounded-isian border border-pengganti bg-gading px-3 py-2.5 text-12 leading-relaxed text-teks-isi">
        Disimpan dalam satu transaksi: kantor pos, target scraping (aktif),{' '}
        {angka(d.ulasan_terambil)} review, foto, statistik kantor pos dan wilayah, serta Log
        Aktivitas. Biaya run {usd(d.biaya_usd)}.
      </p>
      {galat && (
        <p role="alert" className="text-14 font-semibold text-bahaya">
          {galat}
        </p>
      )}
      <div className="-mx-[22px] flex justify-end gap-2.5 border-t border-garis px-[22px] pt-3.5">
        <Tombol varian="sekunder" onClick={batalkan} memproses={batal.isPending}>
          Batalkan
        </Tombol>
        <Tombol onClick={kirimSimpan} memproses={simpan.isPending}>
          Simpan sebagai kantor pos
        </Tombol>
      </div>
    </>
  );
};

export default PratinjauTambah;

import { useId, useRef, useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import KolomPilihan from '@components/KolomPilihan';
import Lencana from '@components/Lencana';
import Tombol from '@components/Tombol';
import { ALASAN_SEMBUNYIKAN_ULASAN, KODE_ALASAN_LAINNYA } from '@data/alasanSembunyikan';
import { BATAS } from '@data/batas';
import { waktuRelatif } from '@helpers/format';
import { LABEL_SUMBER_ULASAN } from '@helpers/jelajahUlasan';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import { galatIsianServer, periksaTeks } from '@helpers/validasi';
import { useTetapSembunyikanUlasan } from '@hooks/data/admin/moderasi';
import TombolMunculkan from './TombolMunculkan';

const PILIHAN_ALASAN = [
  { nilai: '', label: 'Tidak diganti' },
  ...ALASAN_SEMBUNYIKAN_ULASAN.map((a) => ({
    nilai: a.kode,
    label: a.kode === KODE_ALASAN_LAINNYA ? 'Lainnya (wajib isi keterangan)' : a.label,
  })),
];

const Teks = ({ judul, teks, baru = false }) => (
  <div
    className={`rounded-isian border p-3 ${baru ? 'border-info-garis bg-info' : 'border-garis bg-gading'}`}
  >
    <p className={`mb-1.5 text-12 font-bold ${baru ? 'text-info-teks-2' : 'text-teks-2'}`}>
      {judul}
    </p>
    <p className="text-14 leading-relaxed whitespace-pre-line">
      {teks ?? <em className="text-teks-2">(tanpa teks)</em>}
    </p>
  </div>
);

// Ulasan web yang diedit pemiliknya setelah disembunyikan (2.4): teks lama vs baru, lalu Munculkan
// atau Tetap sembunyikan (A-44; alasan boleh diganti, keterangan wajib bila "Lainnya"). Kedua
// pilihan mengosongkan tanda "perlu ditinjau", jadi kartu pindah ke tabel dan badge turun.
const KartuDiedit = ({ u, onRiwayat }) => {
  const tetap = useTetapSembunyikanUlasan();
  const [alasan, setAlasan] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [galat, setGalat] = useState({});
  const sedang = useRef(false);
  const idJudul = useId();
  const sumber = LABEL_SUMBER_ULASAN[u.sumber] ?? u.sumber;

  const tetapSembunyikan = async () => {
    if (sedang.current) return;
    const ket = keterangan.trim();
    const salah = alasan
      ? periksaTeks(ket, {
          ...BATAS.keteranganAlasan,
          wajib: alasan === KODE_ALASAN_LAINNYA,
        })
      : null;
    setGalat({ keterangan: salah ?? undefined });
    if (salah) return;
    sedang.current = true;
    try {
      await tetap.mutateAsync({
        id: u.id,
        ...(alasan ? { alasan, ...(ket ? { keterangan: ket } : {}) } : {}),
      });
      beritahu.berhasil('Ulasan tetap disembunyikan.');
    } catch (g) {
      if (g?.kode === 'VALIDASI_GAGAL') {
        const s = galatIsianServer(g);
        setGalat({ alasan: s.alasan, keterangan: s.keterangan });
      } else {
        beritahu.galat(pesanGalat(g));
      }
    } finally {
      sedang.current = false;
    }
  };

  return (
    <section
      aria-labelledby={idJudul}
      className="flex flex-col gap-3 rounded-kotak border border-kuning-garis bg-putih p-5"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <Lencana warna="kuning">Diedit pemilik, perlu ditinjau</Lencana>
        <h2 id={idJudul} className="text-16 font-extrabold">
          {u.kantor.nama} · ulasan {sumber} · diedit {waktuRelatif(u.diedit_pada)}
        </h2>
      </div>
      <p className="text-13 text-teks-2">
        Disembunyikan oleh {u.disembunyikan?.oleh?.nama ?? 'admin'}{' '}
        {waktuRelatif(u.disembunyikan?.pada)} · alasan: {u.disembunyikan?.alasan}. Hasil edit tetap
        tersembunyi sampai Anda memutuskan.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Teks judul="Teks lama" teks={u.teks_lama} />
        <Teks judul="Teks baru" teks={u.teks} baru />
      </div>
      <div className="flex flex-wrap items-end gap-2.5">
        <KolomPilihan
          label="Alasan bila tetap disembunyikan (boleh diganti)"
          gayaLabel="filter"
          pilihan={PILIHAN_ALASAN}
          value={alasan}
          onChange={(e) => setAlasan(e.target.value)}
          galat={galat.alasan}
          className="min-w-[260px] flex-[1_1_260px]"
        />
        <TombolMunculkan id={u.id} ukuran="sedang" />
        <Tombol
          varian="garisBahaya"
          ukuran="sedang"
          onClick={tetapSembunyikan}
          memproses={tetap.isPending}
        >
          Tetap sembunyikan
        </Tombol>
      </div>
      {alasan && (
        <IsianTeks
          multiBaris
          rows={2}
          label={alasan === KODE_ALASAN_LAINNYA ? 'Keterangan' : 'Keterangan (boleh kosong)'}
          wajib={alasan === KODE_ALASAN_LAINNYA}
          value={keterangan}
          onChange={(e) => setKeterangan(e.target.value)}
          galat={galat.keterangan}
          keterangan={`${Array.from(keterangan).length}/${BATAS.keteranganAlasan.maks} karakter`}
        />
      )}
      <p className="text-12 text-teks-2">
        Kedua pilihan dicatat di Log Aktivitas. Pemilik melihat label "Disembunyikan oleh admin ·
        menunggu tinjauan" sampai Anda memilih.{' '}
        <button
          type="button"
          onClick={() => onRiwayat(u.id)}
          className="font-bold text-sogan hover:underline"
        >
          Lihat riwayat tindakan
        </button>
      </p>
    </section>
  );
};

export default KartuDiedit;

import { useEffect, useId, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import JudulBagian from '@components/JudulBagian';
import KartuUlasan from '@components/KartuUlasan';
import KeadaanMuat from '@components/KeadaanMuat';
import PilPilihan from '@components/PilPilihan';
import Tombol from '@components/Tombol';
import { PILIHAN_ASPEK_SEMUA } from '@helpers/filterPencarian';
import { angka } from '@helpers/format';
import { useUlasanKantor } from '@hooks/data/publik';
import { useMembantu } from '@hooks/data/ulasan';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';
import TulisUlasan from './TulisUlasan';

const SUMBER = [
  { nilai: null, label: 'Semua sumber' },
  { nilai: 'web', label: 'Web' },
  { nilai: 'google', label: 'Google' },
];
const ID_SAH = /^[1-9]\d*$/;

// Membantu (login, bukan ulasan sendiri). Laporkan: dialognya menyusul, sementara nonaktif.
const AksiUlasan = ({ ulasan }) => {
  const membantu = useMembantu();
  const aktif = ulasan.saya.membantu;
  return (
    <div className="flex flex-wrap gap-2 text-13">
      <button
        type="button"
        aria-pressed={aktif}
        aria-busy={membantu.isPending || undefined}
        onClick={() => {
          if (!membantu.isPending) membantu.mutate({ id: ulasan.id, aktif: !aktif });
        }}
        className={`inline-flex min-h-9 items-center rounded-full border px-3 font-semibold ${aktif ? 'border-sogan bg-chip-aktif text-sogan-tua' : 'border-garis-isian bg-putih text-teks-2 hover:bg-gading'}`}
      >
        Membantu ({angka(ulasan.jumlah_membantu)})
      </button>
      <button
        type="button"
        disabled
        className="inline-flex min-h-9 items-center rounded-full px-3 font-semibold text-teks-2 disabled:cursor-not-allowed"
      >
        Laporkan
      </button>
    </div>
  );
};

const Saringan = ({ urut, sumber, aspek, onUbah }) => {
  const idUrut = useId();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor={idUrut} className="text-13 font-bold text-teks-2">
        Urutkan
      </label>
      <select
        id={idUrut}
        value={urut}
        onChange={(e) => onUbah({ urut: e.target.value })}
        className="h-11 cursor-pointer rounded-isian border border-garis-isian bg-putih px-3 text-14"
      >
        <option value="terbaru">Terbaru</option>
        <option value="membantu">Paling membantu</option>
      </select>
      <div role="group" aria-label="Sumber ulasan" className="flex flex-wrap gap-2">
        {SUMBER.map((s) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={sumber === s.nilai}
            onClick={() => onUbah({ sumber: s.nilai })}
            className={`h-10 rounded-full border px-3.5 text-14 font-semibold ${sumber === s.nilai ? 'border-gelap bg-gelap text-putih' : 'border-garis-isian bg-putih text-teks hover:bg-gading'}`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <PilPilihan
        besar
        label="Aspek: semua"
        labelAksesibel="Saring ulasan menurut aspek"
        awalan="Aspek: "
        pilihan={PILIHAN_ASPEK_SEMUA}
        nilai={aspek ?? ''}
        onUbah={(v) => onUbah({ aspek: v || null })}
      />
    </div>
  );
};

// Bagian Ulasan Detail Lokasi: form/Ulasanmu, urutan, saringan, ulasan tersorot (?ulasan=),
// Muat ulasan lain
const BagianUlasan = ({ kantor, login, className = '' }) => {
  const kantorId = kantor.id;
  const [params, setParams] = useSearchParams();
  const [saringan, setSaringan] = useState({ urut: 'terbaru', sumber: null, aspek: null });
  const sorot = ID_SAH.test(params.get('ulasan') ?? '') ? Number(params.get('ulasan')) : null;
  const query = useUlasanKantor(kantorId, { ...saringan, sorot: sorot ?? undefined });
  const keadaan = useKeadaanMuat(query, {
    kosong: (d) => d.daftar.every((u) => u.saya.milik_saya),
  });
  const sudahGulir = useRef(null);
  const adaSaringan = saringan.sumber !== null || saringan.aspek !== null;

  // Dibuka lewat ?ulasan=: gulir ke ulasan itu (atau ke bagian ini bila tidak tersedia) sekali
  useEffect(() => {
    if (sorot === null || query.data === undefined || sudahGulir.current === sorot) return;
    sudahGulir.current = sorot;
    const tujuan = document.getElementById(`ulasan-${sorot}`) ?? document.getElementById('ulasan');
    const tenang = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    tujuan?.scrollIntoView({ block: 'start', behavior: tenang ? 'auto' : 'smooth' });
    tujuan?.focus({ preventScroll: true });
  }, [sorot, query.data]);

  // Mengubah urutan/saringan melepas ulasan tersorot dari alamat
  const ubah = (bagian) => {
    setSaringan((s) => ({ ...s, ...bagian }));
    if (sorot !== null) {
      setParams(
        (p) => {
          p.delete('ulasan');
          return p;
        },
        { replace: true },
      );
    }
  };

  // Ulasan sendiri sudah tampil di "Ulasanmu", jadi tidak diulang di daftar
  const daftar = (query.data?.daftar ?? []).filter((u) => !u.saya.milik_saya);
  const sorotHilang = query.data?.meta?.sorot_tersedia === false;

  return (
    <section
      id="ulasan"
      tabIndex={-1}
      aria-labelledby="judul-ulasan"
      className={`flex scroll-mt-24 flex-col gap-[18px] rounded-panel border border-garis bg-putih p-6 focus:outline-none ${className}`}
    >
      <JudulBagian id="judul-ulasan" judul="Ulasan" ukuran="kecil" />
      <TulisUlasan kantor={kantor} login={login} />
      <Saringan {...saringan} onUbah={ubah} />

      {sorotHilang && (
        <p role="status" className="rounded-isian border border-garis bg-gading px-4 py-3 text-14">
          Ulasan ini tidak tersedia lagi.
        </p>
      )}

      {keadaan === 'siap' && (
        <ul className="flex flex-col gap-[18px]">
          {daftar.map((u) => (
            <li key={u.id}>
              <KartuUlasan
                varian="lengkap"
                ulasan={u}
                aksi={login && !u.saya.milik_saya ? <AksiUlasan ulasan={u} /> : null}
              />
            </li>
          ))}
        </ul>
      )}
      {keadaan === 'kosong' && (
        <KeadaanMuat
          jenis="kosong"
          judul={adaSaringan ? 'Tidak ada ulasan yang cocok' : 'Belum ada ulasan'}
          pesan={
            adaSaringan
              ? 'Coba saringan lain.'
              : 'Jadilah yang pertama menulis ulasan untuk kantor pos ini.'
          }
          aksi={
            adaSaringan ? (
              <Tombol varian="sekunder" onClick={() => ubah({ sumber: null, aspek: null })}>
                Hapus saringan
              </Tombol>
            ) : null
          }
        />
      )}
      {(keadaan === 'memuat' || keadaan === 'disiapkan' || keadaan === 'galat') && (
        <KeadaanMuat jenis={keadaan} baris={4} onCobaLagi={() => query.refetch()} />
      )}

      {keadaan === 'siap' && query.isFetchNextPageError && (
        <p role="alert" className="text-14 text-bahaya">
          Ulasan lain belum bisa dimuat.
        </p>
      )}
      {keadaan === 'siap' && query.hasNextPage && (
        <Tombol
          varian="sekunder"
          onClick={() => query.fetchNextPage()}
          disabled={query.isFetchingNextPage}
          className="self-center"
        >
          {query.isFetchingNextPage ? 'Memuat…' : 'Muat ulasan lain'}
        </Tombol>
      )}
    </section>
  );
};

export default BagianUlasan;

import BatangSkor from '@components/BatangSkor';
import Bintang from '@components/Bintang';
import FotoOrang from '@components/FotoOrang';
import JudulBagian from '@components/JudulBagian';
import Logo from '@components/Logo';
import PitaBatik from '@components/PitaBatik';
import PolaKawung from '@components/PolaKawung';
import SkorAspek from '@components/SkorAspek';
import StripEmas from '@components/StripEmas';
import { ASPEK } from '@data/aspek';
import { KECAMATAN } from '@data/kecamatan';

const SKOR_CONTOH = [84, 61, 72, 90, 45, 77, 58, null, 66, 70];

const ContohIdentitas = () => (
  <main className="latar-titik min-h-screen p-6 text-15">
    <div className="mx-auto flex max-w-isi flex-col gap-8">
      <header className="flex flex-col gap-1">
        <p className="text-12 font-bold tracking-[0.08em] text-oker uppercase">
          SEMENTARA · Langkah 3.4
        </p>
        <h1 className="font-judul text-40 font-extrabold">Komponen identitas</h1>
      </header>

      <section className="flex flex-col gap-4 rounded-kartu border border-garis bg-putih p-6">
        <JudulBagian judul="Logo" subjudul="Navbar (terang), footer (gelap), besar" />
        <div className="flex flex-wrap items-center gap-8">
          <Logo />
          <span className="rounded-kotak bg-gelap p-4">
            <Logo varian="gelap" ukuran="footer" ikon={false} />
          </span>
          <span className="rounded-kotak bg-gelap p-4">
            <Logo varian="gelap" />
          </span>
          <Logo ukuran="besar" />
        </div>
      </section>

      <section className="latar-hero relative overflow-hidden rounded-hero p-12 text-center text-putih shadow-bingkai-emas">
        <PolaKawung />
        <p className="relative text-14 font-bold tracking-[0.1em] text-emas-muda uppercase">
          Kantor pos se-Kota Semarang
        </p>
        <h2 className="relative mt-3 font-judul text-46 font-extrabold">PolaKawung di Hero</h2>
      </section>

      <section className="relative overflow-hidden rounded-kartu bg-gelap text-teks-terang">
        <PolaKawung opasitas={0.08} titikTengah={false} />
        <StripEmas tinggi={6} />
        <div className="relative p-6 text-14">
          Footer: pola kawung 0,08 tanpa titik, strip emas 6 px
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <JudulBagian
          judul="Antrean paling cepat"
          subjudul="JudulBagian besar (Beranda)"
          aksi={
            <a href="#/contoh-identitas" className="py-2.5 text-15 font-bold text-sogan">
              Lihat lebih banyak →
            </a>
          }
        />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { nama: 'Siti Rahma', id: 1, src: null, bintang: 5 },
            {
              nama: 'Budi Santoso',
              id: 2,
              src: 'https://contoh.invalid/foto-rusak.jpg',
              bintang: 2,
            },
            { nama: 'Nama Reviewer', id: 9, src: null, bintang: 4 },
          ].map((u) => (
            <article
              key={u.id}
              className="flex flex-col gap-3 overflow-hidden rounded-kartu border border-garis bg-putih p-[18px]"
            >
              <PitaBatik className="-mx-[18px] -mt-[18px] mb-0.5" />
              <div className="flex items-center gap-2.5">
                <FotoOrang nama={u.nama} id={u.id} src={u.src} />
                <div>
                  <p className="font-bold">{u.nama}</p>
                  <p className="text-13 text-teks-2">2 jam lalu</p>
                </div>
              </div>
              <Bintang nilai={u.bintang} />
              <p className="text-13 text-teks-2">
                Foto rusak / tidak ada → inisial (warna id mod 6)
              </p>
            </article>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4 rounded-kartu border border-garis bg-putih p-4">
          <SkorAspek skor={86} />
          <SkorAspek skor={null} />
          <SkorAspek skor={72} ringkas />
          <Bintang nilai={4.3} jumlah={1284} ringkas />
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-4 rounded-panel border border-garis bg-putih p-6">
          <JudulBagian judul="Skor per aspek" ukuran="kecil" subjudul="BatangSkor (ambang P-02)" />
          <div className="grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
            {ASPEK.map((a, i) => (
              <BatangSkor
                key={a.kode}
                label={a.label}
                skor={SKOR_CONTOH[i]}
                keterangan={
                  SKOR_CONTOH[i] === null ? 'Data kurang (di bawah 5 ulasan)' : 'Dibahas [n] ulasan'
                }
              />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4 rounded-panel border border-garis bg-putih p-6">
          <JudulBagian judul="Panel Peta Wilayah" ukuran="kecil" subjudul="BatangSkor netral" />
          {ASPEK.map((a, i) => (
            <BatangSkor
              key={a.kode}
              label={a.labelPendek}
              skor={SKOR_CONTOH[i]}
              netral
              teksKosong="Kurang"
            />
          ))}
        </div>
      </section>

      <section className="rounded-kartu border border-garis bg-putih p-6">
        <JudulBagian
          judul="Data statis"
          ukuran="kecil"
          subjudul="data/aspek.js dan data/kecamatan.js"
        />
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <ol className="list-decimal pl-5 text-13">
            {ASPEK.map((a) => (
              <li key={a.kode}>
                <b>{a.judulTerbaik}</b> · {a.label} · {a.labelPendek}
              </li>
            ))}
          </ol>
          <ul className="grid grid-cols-2 gap-1 text-13">
            {KECAMATAN.map((k) => (
              <li key={k.kode}>
                <code>{k.kode}</code> {k.nama}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  </main>
);

export default ContohIdentitas;

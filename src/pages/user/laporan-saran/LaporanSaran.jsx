import { Link } from 'react-router';
import GerbangLogin from '@components/GerbangLogin';
import Ikon from '@components/Ikon';
import IsianTeks from '@components/IsianTeks';
import JudulBagian from '@components/JudulBagian';
import KolomPilihan from '@components/KolomPilihan';
import PitaBatik from '@components/PitaBatik';
import Tombol from '@components/Tombol';
import { useSesiUserStore } from '@stores/sesiUser';
import FormLaporanSaran from './components/FormLaporanSaran';

const KELAS_TAUTAN = 'font-bold text-sogan underline underline-offset-2 hover:text-sogan-tua';
const KELAS_KOTAK = 'rounded-kotak border border-garis bg-putih px-[18px] py-4';

// Bentuk form tanpa data siapa pun: diburamkan untuk tamu, redup selama sesi diperiksa
const FormKosong = () => (
  <div className="flex flex-col gap-3.5">
    <div className="grid gap-3 sm:grid-cols-2">
      <IsianTeks label="Nama" readOnly value="" />
      <IsianTeks label="Email" readOnly value="" />
    </div>
    <KolomPilihan label="Topik" value="" onChange={() => {}}>
      <option value="">Pilih topik</option>
    </KolomPilihan>
    <IsianTeks
      multiBaris
      label="Pesan"
      rows={6}
      readOnly
      value=""
      placeholder="Ceritakan masalah atau saran Anda"
    />
    <Tombol ukuran="besar" className="self-start">
      Kirim
    </Tombol>
  </div>
);

const LangkahBalasan = ({ ikon, titik = false, children }) => (
  <li className="flex items-start gap-3">
    <span
      aria-hidden="true"
      className="relative flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-chip-aktif text-sogan"
    >
      <Ikon nama={ikon} />
      {titik && (
        <span className="absolute -top-[3px] -right-[3px] size-2.5 rounded-full border-2 border-putih bg-badge" />
      )}
    </span>
    <span>{children}</span>
  </li>
);

const Pembuka = () => (
  <section aria-labelledby="judul-laporan" className="flex min-w-0 flex-col gap-3.5">
    <p className="text-13 font-bold tracking-[0.1em] text-oker uppercase">Laporan &amp; Saran</p>
    <h1 id="judul-laporan" className="font-judul text-28 leading-tight font-extrabold sm:text-34">
      Bantu kami membuat PosSemar lebih baik
    </h1>
    <p className="text-16 leading-relaxed text-teks-isi">
      Setiap laporan dan saran yang masuk kami baca dan kami hargai. Masukan Anda membantu kami
      memperbaiki data kantor pos, menjaga ulasan tetap pantas, dan menambah fitur yang benar-benar
      berguna.
    </p>
    <div className={`${KELAS_KOTAK} text-14 leading-relaxed`}>
      <h2 className="mb-1.5 font-bold">Yang bisa Anda sampaikan</h2>
      <ul className="list-disc pl-[18px] text-teks-isi">
        <li>Data kantor pos yang salah: jam buka, lokasi di peta, kantor yang sudah tutup</li>
        <li>Ulasan yang tidak pantas atau spam</li>
        <li>Kendala akun atau tampilan web</li>
        <li>Ide fitur baru</li>
      </ul>
    </div>
    <p className="text-14 leading-relaxed text-teks-2">
      Setiap masukan dicatat dan ditindaklanjuti sesuai kebutuhan. Bila perlu, tim kami akan
      membalas melalui <strong className="text-teks">Pesan diterima</strong> di akun Anda. Untuk
      pertanyaan cepat, lihat{' '}
      <Link to="/hubungi-kami#topik-populer" className={KELAS_TAUTAN}>
        Popular Topics di Hubungi Kami
      </Link>
      .
    </p>
    <div className={`${KELAS_KOTAK} flex flex-col gap-3`}>
      <h2 className="text-14 font-bold">Cara membaca balasan dari tim</h2>
      <ol className="flex flex-col gap-2.5 text-14 leading-normal text-teks-isi">
        <LangkahBalasan ikon="lonceng" titik>
          <strong className="text-teks">Lonceng di navbar</strong> menyala saat ada balasan baru.
        </LangkahBalasan>
        <LangkahBalasan ikon="balas">
          Buka{' '}
          <Link to="/profil/pesan" className={KELAS_TAUTAN}>
            Profil → Pesan diterima
          </Link>{' '}
          untuk membaca isi balasan beserta pesan asli Anda.
        </LangkahBalasan>
      </ol>
      <p className="text-12 text-teks-2">
        Balasan hanya bisa dibaca. Untuk menanggapi, kirim laporan baru dari halaman ini.
      </p>
    </div>
    <p className="text-13 leading-relaxed text-teks-2">
      Untuk keluhan kiriman atau paket, gunakan layanan pengaduan resmi Pos Indonesia.
    </p>
  </section>
);

// Laporan & Saran: tulisan pembuka terbaca semua orang; form hanya untuk user login
const LaporanSaran = () => {
  const status = useSesiUserStore((s) => s.status);
  const pengguna = useSesiUserStore((s) => s.pengguna);

  let form;
  if (status === 'login' && pengguna) {
    form = <FormLaporanSaran pengguna={pengguna} />;
  } else if (status === 'tamu' || status === 'galat') {
    form = (
      <GerbangLogin pesan="Masuk untuk mengirim laporan atau saran.">
        <FormKosong />
      </GerbangLogin>
    );
  } else {
    form = (
      <div inert aria-busy="true" className="opacity-60">
        <FormKosong />
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-form items-start gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,9fr)]">
      <Pembuka />
      <section
        aria-labelledby="judul-form-laporan"
        className="flex min-w-0 flex-col gap-[18px] overflow-hidden rounded-panel border border-garis bg-putih p-5 shadow-kartu sm:p-7"
      >
        <PitaBatik className="-mx-5 -mt-5 h-2 sm:-mx-7 sm:-mt-7" />
        <JudulBagian id="judul-form-laporan" judul="Laporan & Saran" ukuran="besar" />
        {form}
      </section>
    </div>
  );
};

export default LaporanSaran;

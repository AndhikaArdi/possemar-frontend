import { Link } from 'react-router';
import IkonSosmed from '@components/IkonSosmed';
import Logo from '@components/Logo';
import PolaKawung from '@components/PolaKawung';
import StripEmas from '@components/StripEmas';
import { AKSARA_POSSEMAR } from '@data/aksaraJawa';
import { MEDIA_SOSIAL } from '@data/kanal';
import { tanggalPanjang } from '@helpers/format';

const KOLOM = [
  {
    judul: 'Tentang',
    tautan: [
      { label: 'Tentang kami', ke: '/tentang' },
      { label: 'Cara skor dihitung', ke: '/cara-skor' },
      { label: 'Kebijakan privasi', ke: '/privasi' },
    ],
  },
  {
    judul: 'Bantuan',
    tautan: [
      { label: 'Hubungi Kami', ke: '/hubungi-kami' },
      { label: 'Laporan & Saran', ke: '/laporan-saran' },
    ],
  },
];

const KELAS_TAUTAN = 'text-teks-terang hover:text-putih hover:underline';

const TAHUN_INI = new Date().getFullYear();

// rapat: tanpa jarak di atas footer (halaman yang isinya sampai ke bawah, mis. Hasil Pencarian)
const Footer = ({ diperbaruiPada = null, rapat = false }) => (
  <footer className={`relative ${rapat ? '' : 'mt-18'} overflow-hidden bg-gelap text-teks-terang`}>
    <PolaKawung opasitas={0.08} titikTengah={false} />
    <StripEmas tinggi={6} />
    <div className="relative mx-auto flex max-w-isi flex-col gap-10 px-6 py-12 md:flex-row md:flex-wrap md:justify-between">
      <div className="flex flex-col gap-2.5 md:flex-[1_1_280px]">
        <Logo varian="gelap" ukuran="footer" ikon={false} />
        <p lang="jv" className="font-jawa text-16 text-emas">
          {AKSARA_POSSEMAR}
        </p>
        <p className="max-w-[360px] text-14 leading-relaxed">
          Analisis rating dan ulasan kantor pos se-Kota Semarang. Sebagian ulasan berasal dari
          Google Maps; aspek dan sentimen dihitung otomatis oleh model.
        </p>
      </div>

      <nav aria-label="Tautan footer" className="flex flex-col gap-10 sm:flex-row sm:flex-wrap">
        {KOLOM.map((k) => (
          <div key={k.judul} className="flex flex-col gap-2.5 text-14">
            <h2 className="font-bold text-putih">{k.judul}</h2>
            <ul className="flex flex-col gap-2.5">
              {k.tautan.map((t) => (
                <li key={t.ke}>
                  <Link to={t.ke} className={KELAS_TAUTAN}>
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="flex flex-col gap-2.5 text-14">
          <h2 className="font-bold text-putih">Media sosial</h2>
          <ul className="flex gap-2">
            {MEDIA_SOSIAL.map((m) => (
              <li key={m.kunci}>
                <Link
                  to={m.ke}
                  aria-label={`${m.nama} PosSemar`}
                  className="flex size-11 items-center justify-center rounded-full border border-garis-gelap-2 text-teks-terang hover:border-emas hover:text-putih"
                >
                  <IkonSosmed kunci={m.kunci} kode={m.kode} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </div>

    <div className="relative border-t border-garis-gelap">
      <div className="mx-auto flex max-w-isi flex-wrap justify-between gap-x-6 gap-y-2 px-6 py-4 text-13 text-teks-terang-2">
        <p>
          © {TAHUN_INI} PosSemar. Data ulasan sebagian dari Google Maps. Dikembangkan untuk PT Pos
          Indonesia cabang Semarang.
        </p>
        {diperbaruiPada && (
          <p className="font-semibold text-teks-terang">
            Data diperbarui {tanggalPanjang(diperbaruiPada)}
          </p>
        )}
      </div>
    </div>
  </footer>
);

export default Footer;

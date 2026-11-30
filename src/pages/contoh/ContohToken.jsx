import { rasioKontras } from '@helpers/kontras';

const KELOMPOK_WARNA = [
  [
    'Latar dan permukaan',
    ['krem', 'putih', 'gading', 'gading-2', 'pengganti', 'kerangka', 'kerangka-2'],
  ],
  ['Teks', ['teks', 'teks-2', 'teks-isi']],
  ['Garis', ['garis', 'garis-isian', 'garis-tombol', 'garis-pemisah', 'garis-kurang']],
  [
    'Merek',
    [
      'sogan',
      'sogan-tua',
      'gelap',
      'gelap-2',
      'gelap-3',
      'emas',
      'emas-muda',
      'oker',
      'oker-teks',
      'bintang',
    ],
  ],
  [
    'Di atas latar gelap',
    ['teks-terang', 'teks-terang-2', 'label-terang', 'garis-gelap', 'garis-aktif'],
  ],
  [
    'Status',
    [
      'badge',
      'bahaya',
      'bahaya-garis',
      'peringatan',
      'peringatan-garis',
      'peringatan-teks',
      'peringatan-teks-2',
      'info',
      'info-garis',
      'info-teks',
      'info-teks-2',
      'kuning',
      'buka',
    ],
  ],
  ['Skor dan sorot', ['skor', 'skor-teks', 'chip-aktif', 'terpilih', 'belum-dibaca']],
  ['Batang skor dan peta user', ['skor-tinggi', 'skor-sedang', 'skor-rendah', 'peta-terang']],
  ['Avatar inisial', ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4', 'avatar-5', 'avatar-6']],
  [
    'Warna data admin',
    ['data-positif', 'data-netral', 'data-negatif', 'data-tengah', 'data-ujung-negatif'],
  ],
];

const UKURAN = [11, 12, 13, 14, 15, 17, 18, 22, 24, 28, 34, 40, 46, 56];
const KELAS_UKURAN = {
  11: 'text-11',
  12: 'text-12',
  13: 'text-13',
  14: 'text-14',
  15: 'text-15',
  17: 'text-17',
  18: 'text-18',
  22: 'text-22',
  24: 'text-24',
  28: 'text-28',
  34: 'text-34',
  40: 'text-40',
  46: 'text-46',
  56: 'text-56',
};
const SUDUT = [
  ['rounded-lencana', '4'],
  ['rounded-tombol', '8'],
  ['rounded-isian', '10'],
  ['rounded-kotak', '12'],
  ['rounded-dialog', '14'],
  ['rounded-kartu', '16'],
  ['rounded-panel', '20'],
  ['rounded-hero', '24'],
  ['rounded-full', 'pil'],
];
const BAYANGAN = [
  'shadow-kartu',
  'shadow-menu',
  'shadow-dialog',
  'shadow-peta',
  'shadow-bingkai-emas',
  'shadow-dialog-admin',
  'shadow-menu-admin',
  'shadow-panel-samping',
  'shadow-kartu-masuk',
];

const nilaiToken = (nama) =>
  getComputedStyle(document.documentElement).getPropertyValue(`--color-${nama}`).trim();

const rasio = (a, b) => {
  try {
    return rasioKontras(nilaiToken(a), nilaiToken(b)).toFixed(2);
  } catch {
    return '–';
  }
};

const Bagian = ({ judul, children }) => (
  <section className="rounded-kartu border border-garis bg-putih p-6 shadow-kartu">
    <h2 className="mb-4 text-18 font-extrabold">{judul}</h2>
    {children}
  </section>
);

const Kontras = ({ teks, latar, label, catatan }) => (
  <div className="rounded-kotak border border-garis p-3">
    <div
      className="mb-2 rounded-tombol px-3 py-2 text-12 font-bold"
      style={{ color: `var(--color-${teks})`, background: `var(--color-${latar})` }}
    >
      {label}
    </div>
    <p className="text-12 text-teks-2">
      {teks} di {latar}: <b className="text-teks">{rasio(teks, latar)} : 1</b> {catatan}
    </p>
  </div>
);

const ContohToken = () => (
  <main className="latar-titik min-h-screen p-6">
    <div className="mx-auto flex max-w-isi flex-col gap-6">
      <header>
        <p className="text-12 font-bold tracking-[0.08em] text-oker-teks uppercase">
          SEMENTARA · Langkah 3.1
        </p>
        <h1 className="font-judul text-40 font-extrabold">
          Pos<span className="text-oker">Semar</span> · contoh token
        </h1>
        <p className="text-15 text-teks-isi">
          Semua warna, huruf, ukuran, sudut, bayangan, pola, dan gerak dari @theme.
        </p>
      </header>

      <Bagian judul="Pilihan kontras (Anda pilih setelah melihat di layar)">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h3 className="text-14 font-bold">Badge jumlah (huruf 11-12 px tebal, putih)</h3>
            <Kontras
              teks="putih"
              latar="badge"
              label="3 baru · usul #A9480F"
              catatan="(token sekarang)"
            />
            <Kontras
              teks="putih"
              latar="data-negatif"
              label="3 baru · kanvas #C2571A"
              catatan="(di bawah 4,5)"
            />
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-14 font-bold">Teks kecil oker (13-14 px tebal, di krem)</h3>
            <Kontras
              teks="oker-teks"
              latar="krem"
              label="LAPORAN & SARAN · usul #7A4B00"
              catatan="(token sekarang)"
            />
            <Kontras
              teks="sogan"
              latar="krem"
              label="LAPORAN & SARAN · sogan #7A3E12"
              catatan="(pilihan lain)"
            />
            <Kontras
              teks="oker"
              latar="krem"
              label="LAPORAN & SARAN · kanvas #9A6B12"
              catatan="(di bawah 4,5)"
            />
          </div>
        </div>
      </Bagian>

      <Bagian judul="Warna">
        <div className="flex flex-col gap-5">
          {KELOMPOK_WARNA.map(([judul, daftar]) => (
            <div key={judul}>
              <h3 className="mb-2 text-13 font-bold text-teks-2">{judul}</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
                {daftar.map((nama) => (
                  <div key={nama} className="overflow-hidden rounded-kotak border border-garis">
                    <div className="h-14" style={{ background: `var(--color-${nama})` }} />
                    <div className="p-2">
                      <p className="text-12 font-bold">{nama}</p>
                      <p className="font-mono text-11 text-teks-2">{nilaiToken(nama)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="relative h-16 overflow-hidden rounded-kotak border border-garis bg-putih">
            <div className="absolute inset-0 bg-overlay" />
            <p className="relative p-3 text-13 font-bold text-putih">
              overlay rgb(31 26 21 / 0.45)
            </p>
          </div>
        </div>
      </Bagian>

      <Bagian judul="Huruf">
        <div className="flex flex-col gap-3">
          {[400, 500, 600, 700, 800].map((tebal) => (
            <p key={tebal} className="text-17" style={{ fontWeight: tebal }}>
              Plus Jakarta Sans {tebal} · Kantor Pos Semarang 50135 · 4,3 ★
            </p>
          ))}
          <p className="font-judul text-28 font-bold">Playfair Display 700 · Ranking aspek</p>
          <p className="font-judul text-28 font-extrabold">Playfair Display 800 · PosSemar</p>
          <p className="font-jawa text-22 font-medium">Noto Sans Javanese 500 · ꦱꦼꦩꦫꦁ</p>
          <p className="font-jawa text-22 font-bold">Noto Sans Javanese 700 · ꦱꦼꦩꦫꦁ</p>
          <p className="text-14 tabular-nums">tabular-nums (admin): 1.234 · 98,7% · 12:05</p>
        </div>
      </Bagian>

      <Bagian judul="Ukuran huruf (px)">
        <div className="flex flex-col gap-1">
          {UKURAN.map((u) => (
            <p key={u} className={`${KELAS_UKURAN[u]} font-bold`}>
              {u} · Pelayanan petugas
            </p>
          ))}
        </div>
      </Bagian>

      <Bagian judul="Sudut dan bayangan">
        <div className="mb-6 flex flex-wrap gap-4">
          {SUDUT.map(([kelas, px]) => (
            <div
              key={kelas}
              className={`${kelas} flex h-20 w-28 items-center justify-center bg-chip-aktif text-12 font-bold`}
            >
              {px}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-6">
          {BAYANGAN.map((kelas) => (
            <div
              key={kelas}
              className={`${kelas} flex h-20 w-40 items-center justify-center rounded-kotak bg-putih text-12`}
            >
              {kelas}
            </div>
          ))}
        </div>
      </Bagian>

      <Bagian judul="Pola, gradien, dan gerak">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="latar-titik h-28 rounded-kotak border border-garis p-2 text-12">
            latar-titik
          </div>
          <div className="latar-titik-rapat h-28 rounded-kotak border border-garis p-2 text-12">
            latar-titik-rapat
          </div>
          <div className="latar-data-kurang h-28 rounded-kotak border border-garis p-2 text-12 font-bold">
            Data kurang
          </div>
          <div className="latar-hero h-28 rounded-hero p-4 text-14 font-bold text-putih">
            latar-hero
          </div>
          <div className="latar-hero-tengah h-28 rounded-panel p-4 text-14 font-bold text-putih">
            latar-hero-tengah
          </div>
          <div className="flex h-28 items-center gap-6 rounded-kotak border border-garis bg-putih p-4 text-12">
            <span className="flex items-center gap-2">
              <span className="size-3 animate-kedip rounded-full bg-oker" /> kedip
            </span>
            <span className="flex items-center gap-2">
              <span className="size-5 animate-putar rounded-full border-2 border-garis border-t-sogan" />{' '}
              putar
            </span>
          </div>
        </div>
        <button
          type="button"
          className="mt-4 h-11 rounded-tombol bg-sogan px-5 text-14 font-bold text-putih hover:bg-sogan-tua"
        >
          Tekan Tab untuk melihat cincin fokus
        </button>
      </Bagian>
    </div>
  </main>
);

export default ContohToken;

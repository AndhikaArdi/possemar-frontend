import { useEffect, useState } from 'react';
import BadgeJumlah from '@components/BadgeJumlah';
import ChipPilihan from '@components/ChipPilihan';
import IsianTeks from '@components/IsianTeks';
import KeadaanMuat from '@components/KeadaanMuat';
import KolomPilihan from '@components/KolomPilihan';
import Lencana from '@components/Lencana';
import Modal from '@components/Modal';
import MuatLagi from '@components/MuatLagi';
import Tab from '@components/Tab';
import Tombol from '@components/Tombol';

const Bagian = ({ judul, children }) => (
  <section className="flex flex-col gap-4 rounded-kartu border border-garis bg-putih p-6 admin:rounded-kotak">
    <h2 className="text-18 font-extrabold">{judul}</h2>
    {children}
  </section>
);

const ContohKomponen = () => {
  const [admin, setAdmin] = useState(false);
  const [modal, setModal] = useState(null);
  const [tab, setTab] = useState('masuk');
  const [tabAdmin, setTabAdmin] = useState('perbarui-data');
  const [sumber, setSumber] = useState('semua');
  const [chipFilter, setChipFilter] = useState(['Kecamatan: Tembalang', 'Rating 4+']);
  const [memuat, setMemuat] = useState(false);

  useEffect(
    () => () => {
      delete document.documentElement.dataset.sisi;
    },
    [],
  );

  const gantiSisi = () => {
    const html = document.documentElement;
    if (admin) delete html.dataset.sisi;
    else html.dataset.sisi = 'admin';
    setAdmin(!admin);
  };

  const cobaMuat = () => {
    setMemuat(true);
    setTimeout(() => setMemuat(false), 1500);
  };

  return (
    <main
      className={`min-h-screen p-6 ${admin ? 'bg-krem text-14 tabular-nums' : 'latar-titik text-15'}`}
    >
      <div className="mx-auto flex max-w-isi flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-12 font-bold tracking-[0.08em] text-oker uppercase">
              SEMENTARA · Langkah 3.3
            </p>
            <h1 className="font-judul text-40 font-extrabold">Komponen dasar</h1>
          </div>
          <Tombol varian="sekunder" onClick={gantiSisi}>
            {admin ? 'Tampilan user' : 'Tampilan admin'}
          </Tombol>
        </header>

        <Bagian judul="Tombol">
          {['normal', 'kecil', 'besar'].map((ukuran) => (
            <div key={ukuran} className="flex flex-wrap items-center gap-3">
              <span className="w-16 text-12 text-teks-2">{ukuran}</span>
              <Tombol ukuran={ukuran}>Simpan</Tombol>
              <Tombol ukuran={ukuran} varian="sekunder">
                Batal
              </Tombol>
              <Tombol ukuran={ukuran} varian="bahaya">
                Hapus akun
              </Tombol>
              <Tombol ukuran={ukuran} varian="teks">
                Lihat semua
              </Tombol>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <Tombol memproses>Menyimpan</Tombol>
            <Tombol disabled>Nonaktif</Tombol>
            <Tombol ke="/apa-saja" varian="sekunder">
              Tautan internal
            </Tombol>
          </div>
        </Bagian>

        <Bagian judul="Isian dan pilihan">
          <div className="grid gap-4 md:grid-cols-2">
            <IsianTeks label="Nama tampilan" placeholder="Nama Anda" keterangan="2–50 karakter" />
            <IsianTeks label="Email" type="email" wajib galat="Format email belum benar." />
            <IsianTeks label="Ulasan (maks. 5000 karakter)" multiBaris rows={4} />
            <div className="flex flex-col gap-4">
              <KolomPilihan
                label="Kecamatan"
                gayaLabel="filter"
                pilihan={[
                  { nilai: '', label: 'Semua kecamatan' },
                  { nilai: '1', label: 'Banyumanik' },
                  { nilai: '15', label: 'Tembalang' },
                ]}
              />
              <IsianTeks label="Nonaktif" disabled defaultValue="Tidak bisa diubah" />
            </div>
          </div>
        </Bagian>

        <Bagian judul="Tab">
          <Tab
            label="Masuk atau daftar"
            daftar={[
              { nilai: 'masuk', label: 'Masuk' },
              { nilai: 'daftar', label: 'Daftar' },
            ]}
            aktif={tab}
            onGanti={setTab}
          >
            <p className="text-14 text-teks-2">Isi tab: {tab}</p>
          </Tab>
          <Tab
            gaya="garis"
            label="Pembaruan Data"
            daftar={[
              { nilai: 'perbarui-data', label: 'Perbarui Data' },
              { nilai: 'analisis', label: 'Update Analisis' },
              { nilai: 'riwayat', label: 'Riwayat' },
            ]}
            aktif={tabAdmin}
            onGanti={setTabAdmin}
          >
            <p className="text-14 text-teks-2">Isi tab: {tabAdmin}</p>
          </Tab>
        </Bagian>

        <Bagian judul="Chip, lencana, badge">
          <div className="flex flex-wrap gap-2">
            {['semua', 'web', 'google'].map((s) => (
              <ChipPilihan key={s} terpilih={sumber === s} onClick={() => setSumber(s)}>
                {s === 'semua' ? 'Semua sumber' : s === 'web' ? 'Web' : 'Google'}
              </ChipPilihan>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {chipFilter.map((c) => (
              <ChipPilihan key={c} onHapus={() => setChipFilter(chipFilter.filter((x) => x !== c))}>
                {c}
              </ChipPilihan>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Lencana bentuk="kotak">Google</Lencana>
            <Lencana>Topik: Saran</Lencana>
            <Lencana warna="biru">Selesai</Lencana>
            <Lencana warna="kuning">Berjalan</Lencana>
            <Lencana warna="oranye">Gagal</Lencana>
            <Lencana warna="gelap">Superuser</Lencana>
            <span className="ml-4 flex items-center gap-2 text-13">
              Badge: <BadgeJumlah jumlah={3} label="notifikasi belum dibaca" />
              <BadgeJumlah jumlah={12} label="notifikasi belum dibaca" />
              <BadgeJumlah jumlah={0} />
            </span>
          </div>
        </Bagian>

        <Bagian judul="Modal">
          <div className="flex flex-wrap gap-3">
            <Tombol onClick={() => setModal('biasa')}>Buka dialog</Tombol>
            <Tombol varian="bahaya" onClick={() => setModal('bahaya')}>
              Buka dialog hapus
            </Tombol>
          </div>
          <Modal terbuka={modal === 'biasa'} onTutup={() => setModal(null)} judul="Laporkan ulasan">
            <KolomPilihan
              label="Alasan"
              pilihan={[
                { nilai: 'kasar', label: 'Kata kasar' },
                { nilai: 'spam', label: 'Spam' },
              ]}
            />
            <IsianTeks label="Keterangan (opsional)" multiBaris rows={3} />
            <div className="flex justify-end gap-3">
              <Tombol varian="sekunder" onClick={() => setModal(null)}>
                Batal
              </Tombol>
              <Tombol onClick={() => setModal(null)}>Kirim laporan</Tombol>
            </div>
          </Modal>
          <Modal
            terbuka={modal === 'bahaya'}
            onTutup={() => setModal(null)}
            judul="Hapus akun?"
            bahaya
          >
            <p className="text-15 text-teks-isi">
              Ulasan Anda ikut dihapus dan tidak bisa dipulihkan.
            </p>
            <div className="flex justify-end gap-3">
              <Tombol varian="sekunder" onClick={() => setModal(null)} data-fokus-awal>
                Batal
              </Tombol>
              <Tombol varian="bahaya" onClick={() => setModal(null)}>
                Hapus akun
              </Tombol>
            </div>
          </Modal>
        </Bagian>

        <Bagian judul="Keadaan muat dan Muat lagi">
          <KeadaanMuat jenis="memuat" baris={4} />
          <KeadaanMuat jenis="disiapkan" />
          <KeadaanMuat jenis="galat" onCobaLagi={() => {}} />
          <KeadaanMuat
            jenis="kosong"
            judul="Tidak ada kantor pos yang cocok"
            pesan="Coba kurangi filter atau ubah kata pencarian."
            aksi={<Tombol varian="sekunder">Hapus filter</Tombol>}
          />
          <MuatLagi adaLagi memuat={memuat} onMuat={cobaMuat} />
        </Bagian>
      </div>
    </main>
  );
};

export default ContohKomponen;

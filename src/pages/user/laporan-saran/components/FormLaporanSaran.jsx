import { useEffect, useId, useState } from 'react';
import { useNavigate } from 'react-router';
import IsianTeks from '@components/IsianTeks';
import KolomPilihan from '@components/KolomPilihan';
import Tombol from '@components/Tombol';
import { BATAS } from '@data/batas';
import { TOPIK_LAPORAN_SARAN } from '@data/laporan';
import { pesanTerlaluSering } from '@helpers/batasFrekuensi';
import { bacaDrafLaporan, hapusDrafLaporan, simpanDrafLaporan } from '@helpers/drafLaporanSaran';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import { alamatMasuk } from '@helpers/tautan';
import { galatIsianServer, periksaTeks } from '@helpers/validasi';
import { useKirimLaporanSaran } from '@hooks/data/laporanSaran';

const PILIHAN_TOPIK = [
  { nilai: '', label: 'Pilih topik' },
  ...TOPIK_LAPORAN_SARAN.map((t) => ({ nilai: t.kode, label: t.label })),
];
const KOSONG = { topik: '', pesan: '' };
const { min: MIN_PESAN, maks: MAKS_PESAN } = BATAS.pesanLaporanSaran;

const periksa = ({ topik, pesan }) => ({
  topik: topik ? undefined : 'Pilih topik.',
  pesan: periksaTeks(pesan, BATAS.pesanLaporanSaran) ?? undefined,
});

// Nama dan email hanya tampilan: backend mengambilnya dari akun yang login
const FormLaporanSaran = ({ pengguna }) => {
  const kirimLaporan = useKirimLaporanSaran();
  const navigate = useNavigate();
  const [draf] = useState(() => bacaDrafLaporan(pengguna.id));
  const [isian, setIsian] = useState(draf ?? KOSONG);
  const [galat, setGalat] = useState({});
  // info: 'terkirim' | 'draf' | null; galatUmum: 429 atau galat lain di atas tombol Kirim
  const [info, setInfo] = useState(draf ? 'draf' : null);
  const [galatUmum, setGalatUmum] = useState(null);
  const idKetAkun = useId();

  useEffect(() => {
    if (draf) hapusDrafLaporan();
  }, [draf]);

  const ubah = (nama) => (e) => setIsian((s) => ({ ...s, [nama]: e.target.value }));

  const tanganiGalat = (g) => {
    if (g?.kode === 'SESI_BERAKHIR' || g?.kode === 'BELUM_MASUK') {
      simpanDrafLaporan(pengguna.id, isian);
      navigate(alamatMasuk({ pathname: '/laporan-saran' }));
    } else if (g?.kode === 'VALIDASI_GAGAL') {
      const dariServer = galatIsianServer(g);
      setGalat({ topik: dariServer.topik, pesan: dariServer.pesan });
    } else if (g?.kode === 'TERLALU_SERING') {
      setGalatUmum(pesanTerlaluSering('laporanSaran'));
    } else {
      setGalatUmum(pesanGalat(g));
    }
  };

  const kirim = async (e) => {
    e.preventDefault();
    const baru = periksa(isian);
    setGalat(baru);
    if (baru.topik || baru.pesan) {
      e.currentTarget.elements.namedItem(baru.topik ? 'topik' : 'pesan')?.focus();
      return;
    }
    setInfo(null);
    setGalatUmum(null);
    try {
      await kirimLaporan.mutateAsync({ topik: isian.topik, pesan: isian.pesan.trim() });
      setIsian(KOSONG);
      setInfo('terkirim');
      beritahu.berhasil('Laporan terkirim. Terima kasih!');
    } catch (g) {
      tanganiGalat(g);
    }
  };

  const jumlahHuruf = Array.from(isian.pesan.trim()).length;
  const lewat = jumlahHuruf > MAKS_PESAN;

  return (
    <div className="flex flex-col gap-3.5">
      {info === 'terkirim' && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-kotak border border-info-garis bg-info px-4 py-3.5 text-14 leading-normal text-info-teks"
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            className="mt-px shrink-0 fill-none stroke-current"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M8 12.5l2.5 2.5L16 9.5" />
          </svg>
          <p>
            <strong>Terima kasih, laporan Anda sudah terkirim.</strong>
            <br />
            Bila tim kami membalas, Anda akan mendapat notifikasi di lonceng dan balasannya ada di
            Pesan diterima.
          </p>
        </div>
      )}
      {info === 'draf' && (
        <p
          role="status"
          className="rounded-kotak border border-garis bg-kuning px-4 py-3 text-14 text-kuning-teks"
        >
          Pesan yang tadi belum terkirim sudah dikembalikan. Periksa lalu kirim lagi.
        </p>
      )}

      <form noValidate onSubmit={kirim} className="flex flex-col gap-3.5">
        <div className="flex flex-col gap-1.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <IsianTeks
              label="Nama"
              readOnly
              value={pengguna.nama_tampilan}
              aria-describedby={idKetAkun}
            />
            <IsianTeks label="Email" readOnly value={pengguna.email} aria-describedby={idKetAkun} />
          </div>
          <p id={idKetAkun} className="text-12 text-teks-2">
            Diambil dari akun Anda, tidak bisa diubah di sini.
          </p>
        </div>

        <KolomPilihan
          label="Topik"
          name="topik"
          pilihan={PILIHAN_TOPIK}
          value={isian.topik}
          onChange={ubah('topik')}
          galat={galat.topik}
          required
        />

        <IsianTeks
          multiBaris
          wajib
          label="Pesan"
          name="pesan"
          rows={6}
          value={isian.pesan}
          onChange={ubah('pesan')}
          placeholder="Ceritakan masalah atau saran Anda"
          galat={galat.pesan}
          keterangan={
            <span className={`flex justify-between gap-3 ${lewat ? 'text-bahaya' : ''}`}>
              <span>
                {MIN_PESAN}–{MAKS_PESAN} karakter.
              </span>
              <span>
                {jumlahHuruf} / {MAKS_PESAN}
              </span>
            </span>
          }
        />

        <p className="text-12 leading-normal text-teks-2">
          Nama dan email Anda dikirim bersama laporan agar pengelola memahami konteksnya. Email
          tidak ditampilkan ke publik.
        </p>

        {galatUmum && (
          <p
            role="alert"
            className="rounded-kotak border border-peringatan-garis bg-peringatan px-4 py-3 text-14 font-semibold text-peringatan-teks"
          >
            {galatUmum}
          </p>
        )}

        <Tombol
          type="submit"
          ukuran="besar"
          memproses={kirimLaporan.isPending}
          className="self-start"
        >
          Kirim
        </Tombol>
      </form>
    </div>
  );
};

export default FormLaporanSaran;

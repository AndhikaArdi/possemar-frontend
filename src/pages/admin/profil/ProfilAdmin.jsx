import { useNavigate } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import Tombol from '@components/Tombol';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import { useKeluarAdmin, useKeluarSemuaAdmin } from '@hooks/data/admin/akun';
import { RUTE_MASUK_ADMIN } from '@routes/penjaga';
import { useSesiAdminStore } from '@stores/sesiAdmin';
import FormSandiAdmin from './components/FormSandiAdmin';
import KartuDataAkun from './components/KartuDataAkun';

const KartuSesi = ({ onKeluarSemua, memproses }) => (
  <section
    aria-labelledby="judul-sesi"
    className="flex flex-col gap-2.5 rounded-kotak border border-garis bg-putih p-[22px]"
  >
    <h2 id="judul-sesi" className="text-18 font-extrabold">
      Sesi
    </h2>
    <p className="text-14 text-teks-isi">
      Sesi admin berlaku 8 jam. Bila curiga ada yang memakai akun Anda di perangkat lain, keluarkan
      semua sesi, lalu ganti kata sandi.
    </p>
    <div>
      <Tombol varian="garisBahaya" onClick={onKeluarSemua} memproses={memproses}>
        Keluar dari semua perangkat
      </Tombol>
    </div>
  </section>
);

// Profil saya (semua peran). Selama kata sandi sementara (wajibGanti) hanya form ganti
// kata sandi + Keluar yang tampil; endpoint lain dibalas 403 WAJIB_GANTI_SANDI.
const ProfilAdmin = () => {
  const status = useSesiAdminStore((s) => s.status);
  const admin = useSesiAdminStore((s) => s.admin);
  const navigate = useNavigate();
  const keluar = useKeluarAdmin();
  const keluarSemua = useKeluarSemuaAdmin();
  const wajib = status === 'wajibGanti';

  const keMasuk = () => navigate(RUTE_MASUK_ADMIN, { replace: true });

  const keluarSekarang = async () => {
    await keluar.mutateAsync();
    keMasuk();
  };

  const akhiriSemuaSesi = async () => {
    const ya = await konfirmasi({
      judul: 'Keluar dari semua perangkat?',
      teks:
        'Semua sesi akun ini berakhir, termasuk perangkat ini. Anda akan kembali ke halaman ' +
        'Masuk. Pekerjaan yang sedang berjalan (mis. Perbarui Data) tidak ikut berhenti.',
      ya: 'Keluar dari semua',
      bahaya: true,
    });
    if (!ya) return;
    try {
      await keluarSemua.mutateAsync();
      beritahu.info('Semua sesi diakhiri. Silakan masuk lagi.');
      keMasuk();
    } catch (g) {
      beritahu.galat(g);
    }
  };

  // Dipanggil setelah token baru tersimpan dan sesi dibaca ulang
  const sandiDiganti = () => {
    beritahu.berhasil('Kata sandi diganti. Sesi di perangkat lain berakhir.');
    if (wajib) navigate('/dashboard-admin', { replace: true });
  };

  return (
    <HalamanAdmin
      eyebrow="Akun"
      judul="Profil saya"
      aksi={
        wajib && (
          <Tombol varian="sekunder" onClick={keluarSekarang} memproses={keluar.isPending}>
            Keluar
          </Tombol>
        )
      }
    >
      {wajib && (
        <div
          role="alert"
          className="max-w-[1080px] rounded-isian border border-kuning-garis bg-kuning px-3.5 py-3 text-14 text-kuning-teks"
        >
          <strong>Ganti kata sandi sementara Anda dulu.</strong> Halaman admin lain baru bisa dibuka
          setelah kata sandi diganti.
        </div>
      )}
      <div className="flex max-w-[1080px] flex-wrap items-start gap-[18px]">
        {!wajib && admin && <KartuDataAkun admin={admin} />}
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-[18px]">
          <FormSandiAdmin onBerhasil={sandiDiganti} />
          {!wajib && (
            <KartuSesi onKeluarSemua={akhiriSemuaSesi} memproses={keluarSemua.isPending} />
          )}
        </div>
      </div>
    </HalamanAdmin>
  );
};

export default ProfilAdmin;

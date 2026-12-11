import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { KETERANGAN_PERAN, LABEL_PERAN, PERAN } from '@data/menuAdmin';
import { jumlahAktifPerPeran } from '@helpers/akunAdmin';
import { angka } from '@helpers/format';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import {
  useAturUlangSandiAdmin,
  useDaftarAkunAdmin,
  useUbahAkunAdmin,
} from '@hooks/data/admin/akun';
import { useSesiAdminStore } from '@stores/sesiAdmin';
import DialogSandiSementara from './components/DialogSandiSementara';
import DialogTambahAkun from './components/DialogTambahAkun';
import DialogUbahEmail from './components/DialogUbahEmail';
import TabelAkun from './components/TabelAkun';

// Akun Admin (A11; fitur_admin_akun.md 5, 6.1), hanya Superuser. A-07 semua akun; Tambah akun
// (A-08), Ubah peran / Nonaktifkan / Aktifkan / email (A-09), Atur ulang sandi (A-10); semua
// dengan konfirmasi. Kata sandi sementara hanya di state halaman, lalu dihapus saat ditutup.
const AkunAdmin = () => {
  const sayaId = useSesiAdminStore((s) => s.admin?.id ?? null);
  const navigate = useNavigate();
  const daftar = useDaftarAkunAdmin({});
  const ubah = useUbahAkunAdmin();
  const aturUlang = useAturUlangSandiAdmin();
  const [tambah, setTambah] = useState(false);
  const [email, setEmail] = useState(null);
  const [sandi, setSandi] = useState(null);
  const sedang = useRef(false);

  const jaga = async (kerja) => {
    if (sedang.current) return;
    sedang.current = true;
    try {
      await kerja();
    } catch (g) {
      beritahu.galat(g);
    } finally {
      sedang.current = false;
    }
  };

  const gantiPeran = (a, peran) =>
    jaga(async () => {
      if (peran === a.peran) return;
      const ya = await konfirmasi({
        judul: `Ubah peran ${a.nama} menjadi ${LABEL_PERAN[peran]}?`,
        teks: `${KETERANGAN_PERAN[peran]} Semua sesinya langsung berakhir; ia perlu masuk lagi.`,
        ya: 'Ubah peran',
      });
      if (!ya) return;
      await ubah.mutateAsync({ id: a.id, peran });
      beritahu.berhasil(`Peran ${a.nama} kini ${LABEL_PERAN[peran]}.`);
    });

  const gantiAktif = (a) =>
    jaga(async () => {
      const ya = await konfirmasi(
        a.aktif
          ? {
              judul: `Nonaktifkan akun ${a.nama}?`,
              teks: 'Semua sesinya langsung berakhir dan ia tidak bisa masuk lagi. Riwayat, moderasi, dan Log Aktivitas atas namanya tetap tersimpan. Bisa diaktifkan kembali kapan saja.',
              ya: 'Nonaktifkan',
              bahaya: true,
            }
          : {
              judul: `Aktifkan kembali akun ${a.nama}?`,
              teks: 'Ia bisa masuk lagi dengan kata sandi yang sama.',
              ya: 'Aktifkan',
            },
      );
      if (!ya) return;
      await ubah.mutateAsync({ id: a.id, aktif: !a.aktif });
      beritahu.berhasil(`Akun ${a.nama} ${a.aktif ? 'dinonaktifkan' : 'diaktifkan'}.`);
    });

  const atur = (a) =>
    jaga(async () => {
      const ya = await konfirmasi({
        judul: `Atur ulang kata sandi ${a.nama}?`,
        teks: 'Kata sandi lamanya langsung tidak berlaku dan semua sesinya berakhir. Kata sandi sementara baru ditampilkan sekali.',
        ya: 'Atur ulang',
        bahaya: true,
      });
      if (!ya) return;
      const { data } = await aturUlang.mutateAsync(a.id);
      aturUlang.reset();
      setSandi({ nama: a.nama, nilai: data.kata_sandi_sementara });
    });

  const semua = daftar.data?.daftar ?? [];
  const jumlah = jumlahAktifPerPeran(semua);

  return (
    <HalamanAdmin
      eyebrow="Pengaturan · hanya Superuser"
      judul="Akun Admin"
      aksi={<Tombol onClick={() => setTambah(true)}>+ Tambah akun</Tombol>}
    >
      <div className="flex w-full max-w-[1240px] flex-col gap-4">
        <section
          aria-label="Hak tiap peran"
          className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3"
        >
          {PERAN.map((p) => (
            <div
              key={p}
              className="flex flex-col gap-1 rounded-kotak border border-garis bg-putih px-4 py-3"
            >
              <span className="flex items-baseline justify-between gap-2">
                <strong>{LABEL_PERAN[p]}</strong>
                {daftar.data && (
                  <span className="text-13 text-teks-2">{angka(jumlah[p])} aktif</span>
                )}
              </span>
              <span className="text-13 text-teks-isi">{KETERANGAN_PERAN[p]}</span>
            </div>
          ))}
        </section>
        {daftar.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => daftar.refetch()} />}
        {daftar.isPending && <KeadaanMuat jenis="memuat" />}
        {daftar.data && (
          <section className="overflow-hidden rounded-kotak border border-garis bg-putih">
            <TabelAkun
              baris={semua}
              sayaId={sayaId}
              sekarang={daftar.dataUpdatedAt}
              onPeran={gantiPeran}
              onAturUlang={atur}
              onAktif={gantiAktif}
              onUbahEmail={setEmail}
              onProfil={() => navigate('/dashboard-admin/saya')}
            />
            <p className="border-t border-garis-pemisah px-4 py-3 text-13 text-teks-2">
              Akun tidak dihapus, hanya dinonaktifkan, agar Log Aktivitas dan catatan moderasi tetap
              utuh. Selalu harus ada minimal satu superuser aktif.
            </p>
          </section>
        )}
      </div>

      {tambah && (
        <DialogTambahAkun
          onTutup={() => setTambah(false)}
          onBerhasil={({ akun, kata_sandi_sementara: nilai }) => {
            setTambah(false);
            beritahu.berhasil(`Akun ${akun.nama} dibuat.`);
            setSandi({ nama: akun.nama, nilai });
          }}
        />
      )}
      {sandi && (
        <DialogSandiSementara
          nama={sandi.nama}
          nilai={sandi.nilai}
          onTutup={() => setSandi(null)}
        />
      )}
      {email && <DialogUbahEmail akun={email} onTutup={() => setEmail(null)} />}
    </HalamanAdmin>
  );
};

export default AkunAdmin;

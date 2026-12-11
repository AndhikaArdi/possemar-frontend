import TabelData from '@admin/components/TabelData';
import Lencana from '@components/Lencana';
import { LABEL_PERAN, WARNA_PERAN } from '@data/menuAdmin';
import { pilihanPeran, statusAkun } from '@helpers/akunAdmin';
import { tanggalJam } from '@helpers/format';

const TOMBOL_KECIL = 'min-h-9 rounded-tombol border px-2.5 text-13 font-bold';

// Tabel Akun Admin (6.1). Baris akun sendiri tanpa tindakan: peran dan status akun sendiri
// tidak bisa diubah (5: superuser tidak bisa menonaktifkan atau menurunkan perannya sendiri).
const TabelAkun = ({
  baris,
  sayaId,
  sekarang,
  onPeran,
  onAturUlang,
  onAktif,
  onUbahEmail,
  onProfil,
}) => {
  const kolom = [
    {
      kunci: 'nama',
      judul: 'Nama',
      isi: (a) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <strong>{a.nama}</strong>
          {a.id === sayaId && <Lencana warna="biru">Akun Anda</Lencana>}
        </span>
      ),
    },
    {
      kunci: 'email',
      judul: 'Email',
      isi: (a) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="break-all">{a.email}</span>
          {a.id !== sayaId && (
            <button
              type="button"
              onClick={() => onUbahEmail(a)}
              aria-label={`Ubah email ${a.nama}`}
              className="text-13 font-bold text-sogan"
            >
              Ubah
            </button>
          )}
        </span>
      ),
    },
    {
      kunci: 'peran',
      judul: 'Peran',
      isi: (a) => <Lencana warna={WARNA_PERAN[a.peran]}>{LABEL_PERAN[a.peran]}</Lencana>,
    },
    {
      kunci: 'status',
      judul: 'Status',
      isi: (a) => {
        const s = statusAkun(a, sekarang);
        return (
          <span className="flex flex-col items-start gap-0.5">
            <Lencana warna={s.warna}>{s.label}</Lencana>
            {s.ket && <span className="text-12 text-teks-2">{s.ket}</span>}
          </span>
        );
      },
    },
    {
      kunci: 'masuk',
      judul: 'Terakhir masuk',
      isi: (a) => (a.terakhir_masuk_pada ? tanggalJam(a.terakhir_masuk_pada) : 'Belum pernah'),
    },
    { kunci: 'oleh', judul: 'Dibuat oleh', isi: (a) => a.dibuat_oleh?.nama ?? 'Skrip server' },
    {
      kunci: 'tindakan',
      judul: 'Tindakan',
      isi: (a) =>
        a.id === sayaId ? (
          <span className="block max-w-[280px] text-12 text-teks-2">
            Peran dan status akun sendiri tidak bisa diubah. Ganti kata sandi lewat{' '}
            <button type="button" onClick={onProfil} className="font-bold text-sogan underline">
              Profil saya
            </button>
            .
          </span>
        ) : (
          <span className="flex flex-wrap items-center gap-2">
            <select
              aria-label={`Ubah peran ${a.nama}`}
              value={a.peran}
              onChange={(e) => onPeran(a, e.target.value)}
              className="min-h-9 rounded-tombol border border-garis-isian bg-putih px-2 text-13"
            >
              {pilihanPeran(a.peran).map((p) => (
                <option key={p.nilai} value={p.nilai}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => onAturUlang(a)}
              aria-label={`Atur ulang sandi ${a.nama}`}
              className={`${TOMBOL_KECIL} border-garis-isian bg-putih`}
            >
              Atur ulang sandi
            </button>
            <button
              type="button"
              onClick={() => onAktif(a)}
              aria-label={`${a.aktif ? 'Nonaktifkan' : 'Aktifkan'} ${a.nama}`}
              className={`${TOMBOL_KECIL} bg-putih ${a.aktif ? 'border-bahaya-garis text-bahaya' : 'border-garis-isian text-info-teks-2'}`}
            >
              {a.aktif ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
          </span>
        ),
    },
  ];
  return (
    <TabelData
      judul="Akun admin"
      kolom={kolom}
      baris={baris}
      kelasBaris={(a) => (a.aktif ? '' : 'bg-gading text-teks-2')}
    />
  );
};

export default TabelAkun;

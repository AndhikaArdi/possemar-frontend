import { useCallback, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import DialogAlasanSembunyikan from '@admin/components/DialogAlasanSembunyikan';
import FilterLipat from '@admin/components/FilterLipat';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import ChipPilihan from '@components/ChipPilihan';
import IsianTeks from '@components/IsianTeks';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { ALASAN_SEMBUNYIKAN_KANTOR } from '@data/alasanSembunyikan';
import { angka } from '@helpers/format';
import { bacaParamDataKantor, cocokCariKantor, SARING_DATA_KANTOR } from '@helpers/kantorTarget';
import { beritahu, konfirmasi } from '@helpers/notifikasi';
import {
  useDataKantor,
  useMunculkanKantor,
  useSembunyikanKantor,
} from '@hooks/data/admin/kantorPos';
import { useIsianTertunda } from '@hooks/useIsianTertunda';
import AkibatSembunyikan from './components/AkibatSembunyikan';
import DialogTambahKantor from './components/DialogTambahKantor';
import PanelUbahKantor from './components/PanelUbahKantor';
import PitaTambahTertunda from './components/PitaTambahTertunda';
import TabelKantorTarget from './components/TabelKantorTarget';

// Kantor Pos & Target (A8; fitur_admin_kantor_pos.md 2–3), Admin dan Superuser. A-60 sekali;
// cari (nama/Place ID) dan saringan di layar. URL: q, filter, ubah (panel), laporan (dari
// Moderasi), tambah ("baru" atau id pekerjaan; dialog Tambah kantor pos, bagian 4).
// Sembunyikan = dialog alasan (A-62); Munculkan = konfirmasi (A-63).
const KantorTarget = () => {
  const [cari, setCari] = useSearchParams();
  const navigate = useNavigate();
  const p = bacaParamDataKantor(cari);
  const data = useDataKantor({});
  const sembunyikan = useSembunyikanKantor();
  const munculkan = useMunculkanKantor();
  const [disembunyikan, setDisembunyikan] = useState(null);
  const sedangMunculkan = useRef(false);

  const ubahUrl = useCallback(
    (perubahan) =>
      setCari(
        (lama) => {
          const baru = new URLSearchParams(lama);
          Object.entries(perubahan).forEach(([k, v]) =>
            v === null || v === '' ? baru.delete(k) : baru.set(k, String(v)),
          );
          return baru;
        },
        { replace: true },
      ),
    [setCari],
  );
  const [teks, setTeks] = useIsianTertunda(p.q, (q) => ubahUrl({ q }));

  const semua = data.data?.daftar ?? [];
  const tercari = semua.filter((b) => cocokCariKantor(b, p.q));
  const saring = SARING_DATA_KANTOR.find((s) => s.nilai === p.filter);
  const baris = saring ? tercari.filter(saring.cocok) : tercari;
  const terbuka = p.ubah !== null ? (semua.find((b) => b.id === p.ubah) ?? null) : null;
  const placeIdAda = new Set(semua.map((b) => b.target?.place_id).filter(Boolean));

  const tanganiMunculkan = async (b) => {
    if (sedangMunculkan.current) return;
    sedangMunculkan.current = true;
    try {
      const ya = await konfirmasi({
        judul: `Munculkan kembali ${b.nama}?`,
        teks: 'Kantor pos tampil lagi di sisi user. Target scraping tidak otomatis aktif; nyalakan sendiri di Ubah data.',
        ya: 'Munculkan',
      });
      if (!ya) return;
      await munculkan.mutateAsync(b.id);
      beritahu.berhasil(`${b.nama} dimunculkan kembali.`);
    } catch (g) {
      beritahu.galat(g);
    } finally {
      sedangMunculkan.current = false;
    }
  };

  const kirimSembunyikan = async (badan) => {
    await sembunyikan.mutateAsync({ id: disembunyikan.id, ...badan });
    beritahu.berhasil(`${disembunyikan.nama} disembunyikan.`);
    setDisembunyikan(null);
  };

  const jumlahAktif = semua.filter((b) => b.target?.aktif).length;
  const jumlahSembunyi = semua.filter((b) => b.disembunyikan).length;

  return (
    <HalamanAdmin
      eyebrow="Data"
      judul="Kantor Pos & Target"
      aksi={<Tombol onClick={() => ubahUrl({ tambah: 'baru' })}>+ Tambah kantor pos</Tombol>}
    >
      <div className="flex w-full max-w-[1240px] flex-col gap-4">
        <PitaTambahTertunda onBuka={(id) => ubahUrl({ tambah: id })} />
        <section
          aria-label="Cari dan saring kantor pos"
          className="flex flex-col gap-3 rounded-kotak border border-garis bg-putih p-4"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <IsianTeks
              type="search"
              label="Cari nama atau Place ID"
              labelTersembunyi
              placeholder="Cari nama atau Place ID"
              value={teks}
              onChange={(e) => setTeks(e.target.value)}
              className="flex-[0_1_340px]"
            />
            {data.data && (
              <span className="text-13 text-teks-2">
                {angka(semua.length)} kantor pos · {angka(jumlahAktif)} target aktif ·{' '}
                {angka(jumlahSembunyi)} disembunyikan
              </span>
            )}
          </div>
          <FilterLipat
            jumlahAktif={p.filter ? 1 : 0}
            onHapusSemua={() => ubahUrl({ filter: null })}
          >
            <div role="group" aria-label="Saringan cepat" className="flex flex-wrap gap-2">
              <ChipPilihan terpilih={!p.filter} onClick={() => ubahUrl({ filter: null })}>
                Semua · {angka(tercari.length)}
              </ChipPilihan>
              {SARING_DATA_KANTOR.map((s) => (
                <ChipPilihan
                  key={s.nilai}
                  terpilih={p.filter === s.nilai}
                  onClick={() => ubahUrl({ filter: s.nilai })}
                >
                  {s.label} · {angka(tercari.filter(s.cocok).length)}
                </ChipPilihan>
              ))}
            </div>
          </FilterLipat>
        </section>
        {data.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => data.refetch()} />}
        {data.isPending && <KeadaanMuat jenis="memuat" />}
        {data.data && (
          <section className="overflow-hidden rounded-kotak border border-garis bg-putih">
            <TabelKantorTarget
              baris={baris}
              onUbah={(id) => ubahUrl({ ubah: id })}
              onSembunyikan={setDisembunyikan}
              onMunculkan={tanganiMunculkan}
              memprosesMunculkan={munculkan.isPending}
            />
          </section>
        )}
      </div>

      {terbuka && (
        <PanelUbahKantor
          key={terbuka.id}
          kantor={terbuka}
          laporanId={p.laporan}
          onTutup={() => ubahUrl({ ubah: null, laporan: null })}
        />
      )}
      {disembunyikan && (
        <DialogAlasanSembunyikan
          judul={`Sembunyikan ${disembunyikan.nama}?`}
          penjelasan={<AkibatSembunyikan kantor={disembunyikan} />}
          pilihan={ALASAN_SEMBUNYIKAN_KANTOR}
          labelKirim="Sembunyikan kantor pos"
          onBatal={() => setDisembunyikan(null)}
          onKirim={kirimSembunyikan}
        />
      )}
      {p.tambah !== null && (
        <DialogTambahKantor
          pekerjaanId={p.tambah === 'baru' ? null : p.tambah}
          placeIdAda={placeIdAda}
          onMulai={(id) => ubahUrl({ tambah: id })}
          onTutup={() => ubahUrl({ tambah: null })}
          onBaru={() => ubahUrl({ tambah: 'baru' })}
          onBukaAnalisis={() => navigate('/dashboard-admin/pembaruan?tab=analisis')}
        />
      )}
    </HalamanAdmin>
  );
};

export default KantorTarget;

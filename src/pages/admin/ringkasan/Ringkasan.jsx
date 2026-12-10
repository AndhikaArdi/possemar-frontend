import { useState } from 'react';
import { useNavigate } from 'react-router';
import Heatmap from '@admin/components/Heatmap';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import KeadaanMuat from '@components/KeadaanMuat';
import Modal from '@components/Modal';
import { alamatPekerjaan } from '@helpers/pekerjaan';
import { alamatJelajah, cariDenganFilter } from '@helpers/tautanAdmin';
import {
  useRingkasan,
  useSegarkanSetelahPekerjaan,
  useStatusRingkasan,
} from '@hooks/data/admin/analitik';
import { useFilterUrl } from '@hooks/useFilterUrl';
import { useSesiAdminStore } from '@stores/sesiAdmin';
import AntreanModerasi from './components/AntreanModerasi';
import AspekBermasalah from './components/AspekBermasalah';
import KpiRingkasan from './components/KpiRingkasan';
import PerluPerhatian from './components/PerluPerhatian';
import StatusData from './components/StatusData';
import TrenBulanan from './components/TrenBulanan';
import UlasanNegatif from './components/UlasanNegatif';

const BARIS = 'flex flex-wrap items-start gap-5';

// Ringkasan (A2; fitur_admin_ringkasan.md): 8 bagian. Bagian analisis dari satu request A-20
// (filter Periode/Sumber di URL); Status data dan antrean dari A-21 (dipoll 5 detik saat ada
// pekerjaan). Antrean moderasi tidak dirender untuk Pemantau (backend mengirim null).
const Ringkasan = () => {
  const { periode, sumber } = useFilterUrl();
  const filter = { periode, sumber };
  const navigate = useNavigate();
  const peran = useSesiAdminStore((s) => s.admin?.peran);
  const bolehJalankan = peran === 'admin' || peran === 'superuser';
  const [ekspor, setEkspor] = useState(false);
  const ringkasan = useRingkasan(filter);
  const status = useStatusRingkasan();
  useSegarkanSetelahPekerjaan(status.data?.pekerjaan_aktif ?? null);

  const r = ringkasan.data;
  const s = status.data;
  const keJelajahNegatif = () => navigate(alamatJelajah(filter, { sentimen: 'negative' }));

  return (
    <HalamanAdmin
      eyebrow="Dashboard Admin · Kota Semarang"
      judul="Ringkasan"
      filter
      diperbaruiPada={s?.data_diperbarui_pada ?? null}
      onEkspor={() => setEkspor(true)}
    >
      <div className="flex w-full max-w-[1240px] flex-col gap-5">
        {ringkasan.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => ringkasan.refetch()} />}
        {ringkasan.isPending && <KeadaanMuat jenis="memuat" />}
        {r && <KpiRingkasan kpi={r.kpi} onBukaNegatif={keJelajahNegatif} />}

        {r && (
          <div className={BARIS}>
            <AspekBermasalah
              aspek={r.aspek}
              onPilih={(kode) =>
                navigate(`/dashboard-admin/aspek/${kode}${cariDenganFilter(filter)}`)
              }
              onSemua={() =>
                navigate(
                  `/dashboard-admin/aspek/${r.aspek[0]?.aspek ?? 'pelayanan_petugas_staf'}${cariDenganFilter(filter)}`,
                )
              }
            />
            <PerluPerhatian
              daftar={r.perlu_perhatian}
              onLihatUlasan={(p) =>
                navigate(
                  alamatJelajah(filter, {
                    [p.jenis === 'kecamatan' ? 'kecamatan' : 'kantor']: p.id,
                    aspek: p.aspek,
                    sentimen: 'negative',
                  }),
                )
              }
              onPetaWilayah={() => navigate(`/dashboard-admin/wilayah${cariDenganFilter(filter)}`)}
            />
          </div>
        )}

        <div className={BARIS}>
          {r && <TrenBulanan tren={r.tren} />}
          {status.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => status.refetch()} />}
          {s && (
            <StatusData
              status={s}
              bolehJalankan={bolehJalankan}
              onBuka={navigate}
              onBukaPekerjaan={(p) => navigate(alamatPekerjaan(p))}
            />
          )}
        </div>

        {r && (
          <section
            aria-labelledby="judul-heatmap-ringkas"
            className="flex flex-col gap-3 rounded-kotak border border-garis bg-putih p-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 id="judul-heatmap-ringkas" className="text-17 font-extrabold">
                Skor kecamatan × aspek
              </h2>
              <button
                type="button"
                onClick={() => navigate(`/dashboard-admin/wilayah${cariDenganFilter(filter)}`)}
                className="text-14 font-bold text-sogan"
              >
                Buka Peta Wilayah →
              </button>
            </div>
            <Heatmap
              judul="Skor aspek per kecamatan"
              baris={r.heatmap.map((h) => ({ id: h.kecamatan_id, nama: h.nama, aspek: h.aspek }))}
              ringkas
            />
          </section>
        )}

        <div className={BARIS}>
          {r && <UlasanNegatif daftar={r.ulasan_negatif} onJelajah={keJelajahNegatif} />}
          {bolehJalankan && s?.antrean && (
            <AntreanModerasi
              antrean={s.antrean}
              onBuka={() => navigate('/dashboard-admin/moderasi')}
            />
          )}
        </div>
      </div>

      {/* SEMENTARA: isi dialog Ekspor dibuat di langkah 6.16 */}
      <Modal terbuka={ekspor} onTutup={() => setEkspor(false)} judul="Ekspor laporan">
        <p className="text-14 text-teks-2">Dialog Ekspor dibuat di langkah 6.16.</p>
      </Modal>
    </HalamanAdmin>
  );
};

export default Ringkasan;

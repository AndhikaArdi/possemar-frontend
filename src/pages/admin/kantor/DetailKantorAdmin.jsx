import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import KartuUlasanAdmin from '@admin/components/KartuUlasanAdmin';
import ProfilAspek from '@admin/components/ProfilAspek';
import TidakDitemukanAdmin from '@admin/TidakDitemukanAdmin';
import KeadaanMuat from '@components/KeadaanMuat';
import Modal from '@components/Modal';
import { alamatJelajah, cariDenganFilter } from '@helpers/tautanAdmin';
import { useAnalisisKantor, useStatusRingkasan } from '@hooks/data/admin/analitik';
import { useFilterUrl } from '@hooks/useFilterUrl';
import { useSesiAdminStore } from '@stores/sesiAdmin';
import KepalaKantor from './detail/KepalaKantor';
import KpiKantor from './detail/KpiKantor';
import LaporanTempatKantor from './detail/LaporanTempatKantor';
import RiwayatDataKantor from './detail/RiwayatDataKantor';
import SebaranBintangKantor from './detail/SebaranBintangKantor';
import TrenKantor from './detail/TrenKantor';

const KARTU = 'rounded-kotak border border-garis bg-putih p-5';
const BARIS = 'flex flex-wrap items-start gap-5';

// Per Kantor Pos · detail (A5; fitur_admin_analisis_kantor.md 2) dari A-26 (+ A-27 untuk riwayat).
// Laporan data tempat: A-26 mengirim null untuk Pemantau → catatan saja. "Ubah data" hanya untuk
// peran yang punya menu Kantor Pos & Target. Id tak dikenal → halaman 404 admin.
const DetailKantorAdmin = () => {
  const { id: idTeks } = useParams();
  const id = /^\d+$/.test(idTeks ?? '') ? Number(idTeks) : null;
  const navigate = useNavigate();
  const lokasi = useLocation();
  const { periode, sumber } = useFilterUrl();
  const filter = { periode, sumber };
  const peran = useSesiAdminStore((s) => s.admin?.peran);
  const [ekspor, setEkspor] = useState(false);
  const analisis = useAnalisisKantor(id, filter);
  const status = useStatusRingkasan();

  if (id === null || analisis.error?.kode === 'TIDAK_DITEMUKAN') return <TidakDitemukanAdmin />;

  const d = analisis.data;
  const kembali = lokasi.state?.kembali ?? `/dashboard-admin/kantor-pos${cariDenganFilter(filter)}`;

  return (
    <HalamanAdmin
      eyebrow="Analisis"
      judul="Per Kantor Pos"
      filter
      diperbaruiPada={status.data?.data_diperbarui_pada ?? null}
    >
      <div className="flex w-full max-w-[1240px] flex-col gap-5">
        <button
          type="button"
          onClick={() => navigate(kembali)}
          className="self-start text-14 font-bold text-sogan hover:underline"
        >
          ← Semua kantor pos
        </button>
        {analisis.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => analisis.refetch()} />}
        {analisis.isPending && <KeadaanMuat jenis="memuat" />}
        {d && (
          <>
            <KepalaKantor
              kantor={d.kantor}
              penanda={d.penanda}
              bolehKelola={peran === 'admin' || peran === 'superuser'}
              onEkspor={() => setEkspor(true)}
            />
            <KpiKantor kpi={d.kpi} />

            <div className={BARIS}>
              <section
                aria-labelledby="judul-profil-kantor"
                className={`flex min-w-0 flex-[3_1_520px] flex-col gap-3 ${KARTU}`}
              >
                <h2 id="judul-profil-kantor" className="text-17 font-extrabold">
                  Profil aspek
                </h2>
                <ProfilAspek
                  judul="Skor 0–100"
                  baris={d.aspek.map((a) => ({
                    ...a,
                    pembanding: a.skor_kecamatan,
                    pembanding2: a.skor_kota,
                  }))}
                  labelPembanding="rata-rata kecamatan"
                  labelPembanding2="rata-rata kota"
                  judulSelisih="vs kec."
                />
                <p className="text-12 text-teks-2">
                  Kolom kanan: selisih dengan rata-rata kecamatan. Label aspek dari model hanya
                  dibaca, tidak bisa dibetulkan di sini.
                </p>
              </section>
              <div className="flex min-w-0 flex-[2_1_340px] flex-col gap-5">
                <TrenKantor tren={d.tren} />
                <SebaranBintangKantor
                  sebaran={d.sebaran_bintang}
                  rating={d.kpi.rating_rata}
                  google={d.google}
                />
              </div>
            </div>

            <div className={BARIS}>
              <section
                aria-labelledby="judul-negatif-kantor"
                className={`min-w-0 flex-[3_1_520px] ${KARTU}`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 id="judul-negatif-kantor" className="text-17 font-extrabold">
                    Ulasan negatif terbaru
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(alamatJelajah(filter, { kantor: id, sentimen: 'negative' }))
                    }
                    className="text-13 font-bold text-sogan hover:underline"
                  >
                    Buka di Jelajah Ulasan (filter kantor pos ini) →
                  </button>
                </div>
                {d.ulasan_negatif.length === 0 ? (
                  <p className="mt-3 text-14 text-teks-2">
                    Belum ada ulasan negatif di periode ini.
                  </p>
                ) : (
                  <div className="mt-2">
                    {d.ulasan_negatif.map((u) => (
                      <KartuUlasanAdmin key={u.id} ulasan={u} />
                    ))}
                  </div>
                )}
              </section>
              <div className="flex min-w-0 flex-[2_1_340px] flex-col gap-5">
                <RiwayatDataKantor
                  id={id}
                  onBukaRun={(idRun) =>
                    navigate(`/dashboard-admin/pembaruan?tab=riwayat&pekerjaan=${idRun}`)
                  }
                />
                <LaporanTempatKantor
                  laporan={d.laporan_tempat}
                  onModerasi={() => navigate('/dashboard-admin/moderasi?tab=laporan-tempat')}
                />
              </div>
            </div>
          </>
        )}
      </div>

      {/* SEMENTARA: isi dialog Ekspor dibuat di langkah 6.16 */}
      <Modal terbuka={ekspor} onTutup={() => setEkspor(false)} judul="Ekspor kantor pos">
        <p className="text-14 text-teks-2">
          Ekspor {d?.kantor.nama ?? 'kantor pos'} dibuat di langkah 6.16.
        </p>
      </Modal>
    </HalamanAdmin>
  );
};

export default DetailKantorAdmin;

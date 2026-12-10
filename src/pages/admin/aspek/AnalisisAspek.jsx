import { keepPreviousData } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import GrafikTren from '@admin/components/GrafikTren';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import TidakDitemukanAdmin from '@admin/TidakDitemukanAdmin';
import KeadaanMuat from '@components/KeadaanMuat';
import Modal from '@components/Modal';
import Tab from '@components/Tab';
import { ASPEK, ASPEK_LAINNYA, cariAspekAdmin } from '@data/aspek';
import { alamatJelajah, cariDenganFilter } from '@helpers/tautanAdmin';
import { useAspekAdmin, useStatusRingkasan } from '@hooks/data/admin/analitik';
import { useFilterUrl } from '@hooks/useFilterUrl';
import ContohUlasan from './components/ContohUlasan';
import KartuAspek from './components/KartuAspek';
import SkorKecamatan from './components/SkorKecamatan';
import TabelKantorAspek from './components/TabelKantorAspek';

// 11 tab: 10 aspek + `lainnya` di ujung (fitur_admin_analisis_aspek.md 1, [DIPUTUSKAN 2026-11-22])
const DAFTAR_TAB = [...ASPEK, ASPEK_LAINNYA].map((a) => ({ nilai: a.kode, label: a.labelPendek }));

const BARIS = 'flex flex-wrap items-start gap-5';

// Analisis per Aspek (A4; fitur_admin_analisis_aspek.md): satu aspek di seluruh kota dari satu
// request A-24. Aspek di path (/aspek/:aspek), Periode/Sumber di URL dan dibawa saat ganti tab.
// Kode aspek tak dikenal → halaman 404 admin tanpa request.
const AnalisisAspek = () => {
  const { aspek: kode } = useParams();
  const navigate = useNavigate();
  const { periode, sumber } = useFilterUrl();
  const filter = { periode, sumber };
  const [ekspor, setEkspor] = useState(false);
  const aspek = cariAspekAdmin(kode);
  // Saat ganti tab/filter, data lama tetap tampil (redup) sampai data baru datang
  const hasil = useAspekAdmin(aspek ? kode : null, filter, { placeholderData: keepPreviousData });
  const status = useStatusRingkasan();

  if (!aspek) return <TidakDitemukanAdmin />;

  const d = hasil.data;
  // Kartu definisi mengikuti aspek data yang sedang tampil, agar tidak tercampur dengan angka lama
  const aspekData = d ? cariAspekAdmin(d.aspek) : aspek;
  const lainnya = kode === ASPEK_LAINNYA.kode;
  const keJelajah = (sentimen) => navigate(alamatJelajah(filter, { aspek: kode, sentimen }));
  const keKantor = (id) => navigate(`/dashboard-admin/kantor-pos/${id}${cariDenganFilter(filter)}`);
  // Peta Wilayah hanya mengenal 10 aspek; untuk `lainnya` cukup kecamatannya
  const keWilayah = (id) =>
    navigate(
      `/dashboard-admin/wilayah${cariDenganFilter(filter, lainnya ? { kecamatan: id } : { kecamatan: id, aspek: kode })}`,
    );
  const titikTren = (d?.tren ?? []).map((t) => ({ ...t, n: t.positif + t.netral + t.negatif }));

  return (
    <HalamanAdmin
      eyebrow="Analisis"
      judul="Analisis per Aspek"
      filter
      diperbaruiPada={status.data?.data_diperbarui_pada ?? null}
      onEkspor={() => setEkspor(true)}
    >
      <div className="flex w-full max-w-[1240px] flex-col gap-5">
        <Tab
          gaya="pil"
          label="Pilih aspek"
          daftar={DAFTAR_TAB}
          aktif={kode}
          onGanti={(baru) => navigate(`/dashboard-admin/aspek/${baru}${cariDenganFilter(filter)}`)}
        >
          <div
            aria-busy={hasil.isPlaceholderData}
            className={`flex flex-col gap-5 transition-opacity ${hasil.isPlaceholderData ? 'opacity-60' : ''}`}
          >
            {hasil.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => hasil.refetch()} />}
            {hasil.isPending && <KeadaanMuat jenis="memuat" />}
            {d && (
              <>
                <KartuAspek aspek={aspekData} kpi={d.kpi} perSumber={d.per_sumber} />
                <div className={BARIS}>
                  <section
                    aria-labelledby="judul-tren-aspek"
                    className="flex min-w-0 flex-[3_1_520px] flex-col gap-3 rounded-kotak border border-garis bg-putih p-5"
                  >
                    <h2 id="judul-tren-aspek" className="text-17 font-extrabold">
                      Sentimen per bulan
                    </h2>
                    <GrafikTren
                      judul={`Sebutan per bulan menurut sentimen · ${aspekData.labelPendek}`}
                      titik={titikTren}
                      tumpuk
                      tinggi={200}
                      catatan="Tinggi batang = jumlah sebutan aspek ini per bulan. Ulasan Google maksimal 500 terbaru per kantor pos."
                    />
                    <GrafikTren
                      judul={`Skor per bulan · ${aspekData.labelPendek}`}
                      titik={titikTren}
                      garis={{ kunci: 'skor', label: 'Skor', format: String, maks: 100 }}
                      tinggi={140}
                    />
                  </section>
                  <SkorKecamatan daftar={d.per_kecamatan} onPilih={keWilayah} />
                </div>
                <div className={BARIS}>
                  <TabelKantorAspek
                    judul="Kantor pos dengan skor terendah"
                    baris={d.terendah}
                    kelasSkor="text-peringatan-teks-2"
                    onBuka={keKantor}
                  />
                  <TabelKantorAspek
                    judul="Kantor pos dengan skor tertinggi"
                    baris={d.tertinggi}
                    kelasSkor="text-data-positif"
                    onBuka={keKantor}
                  />
                </div>
                <ContohUlasan
                  id="judul-contoh-negatif"
                  judul="Contoh ulasan negatif terbaru"
                  daftar={d.contoh.negatif}
                  kosong="Belum ada ulasan negatif untuk aspek ini di periode ini."
                  onSemua={() => keJelajah('negative')}
                />
                <ContohUlasan
                  id="judul-contoh-positif"
                  judul="Contoh ulasan positif terbaru"
                  daftar={d.contoh.positif}
                  kosong="Belum ada ulasan positif untuk aspek ini di periode ini."
                  onSemua={() => keJelajah('positive')}
                />
              </>
            )}
          </div>
        </Tab>
      </div>

      {/* SEMENTARA: isi dialog Ekspor dibuat di langkah 6.16 */}
      <Modal terbuka={ekspor} onTutup={() => setEkspor(false)} judul="Ekspor laporan">
        <p className="text-14 text-teks-2">Dialog Ekspor dibuat di langkah 6.16.</p>
      </Modal>
    </HalamanAdmin>
  );
};

export default AnalisisAspek;

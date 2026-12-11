import { useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import Tab from '@components/Tab';
import { angka } from '@helpers/format';
import { BAWAAN_MODERASI, bacaParamModerasi, TAB_MODERASI } from '@helpers/moderasi';
import { useStatusRingkasan } from '@hooks/data/admin/analitik';
import TabLaporanSaran from './components/TabLaporanSaran';
import TabLaporanTempat from './components/TabLaporanTempat';
import TabLaporanUlasan from './components/TabLaporanUlasan';
import TabUlasanDisembunyikan from './components/TabUlasanDisembunyikan';

// Moderasi (A9; fitur_admin_moderasi.md 2), Admin dan Superuser. Empat tab; angka di tab dari
// A-21 `antrean` (sama dengan badge menu dan Ringkasan). Pilihan di URL (bacaParamModerasi).
const Moderasi = () => {
  const [cari, setCari] = useSearchParams();
  const navigate = useNavigate();
  const status = useStatusRingkasan();
  const p = bacaParamModerasi(cari);
  const antrean = status.data?.antrean ?? null;

  const ubah = useCallback(
    (perubahan) =>
      setCari(
        (lama) => {
          const baru = new URLSearchParams(lama);
          Object.entries(perubahan).forEach(([kunci, nilai]) => {
            if (nilai === null || nilai === BAWAAN_MODERASI[kunci]) baru.delete(kunci);
            else baru.set(kunci, String(nilai));
          });
          return baru;
        },
        { replace: true },
      ),
    [setCari],
  );

  // Ganti tab: pilihan tab lama tidak dibawa
  const gantiTab = (tab) => setCari(tab === BAWAAN_MODERASI.tab ? {} : { tab }, { replace: true });

  const daftarTab = TAB_MODERASI.map((t) => ({
    nilai: t.nilai,
    label: (
      <>
        {t.label}
        {antrean && ' '}
        {antrean && (
          <span className="text-12 font-semibold text-teks-2">
            · {angka(antrean[t.antrean])} {t.satuan}
          </span>
        )}
      </>
    ),
  }));
  const jumlahBelum = (kunci) => (antrean ? antrean[kunci] : null);

  return (
    <HalamanAdmin
      eyebrow="Moderasi · Laporan & Saran bisa dibalas; laporan lain ditindak lewat data"
      judul="Moderasi"
    >
      <div className="flex w-full max-w-[1240px] flex-col gap-4">
        <Tab
          gaya="garis"
          gulir
          jarak="lega"
          label="Jenis laporan"
          daftar={daftarTab}
          aktif={p.tab}
          onGanti={gantiTab}
        >
          {p.tab === 'laporan-ulasan' && (
            <TabLaporanUlasan p={p} jumlahBelum={jumlahBelum('laporan_ulasan')} onUbah={ubah} />
          )}
          {p.tab === 'laporan-tempat' && (
            <TabLaporanTempat
              p={p}
              jumlahBelum={jumlahBelum('laporan_tempat')}
              onUbah={ubah}
              onUbahData={(l) =>
                navigate(`/dashboard-admin/data-kantor-pos?ubah=${l.kantor.id}&laporan=${l.id}`)
              }
              onBukaKantor={(id) => navigate(`/dashboard-admin/kantor-pos/${id}`)}
            />
          )}
          {p.tab === 'laporan-saran' && (
            <TabLaporanSaran p={p} jumlahBelum={jumlahBelum('laporan_saran')} onUbah={ubah} />
          )}
          {p.tab === 'ulasan-disembunyikan' && (
            <TabUlasanDisembunyikan
              onRiwayat={(id) =>
                navigate(`/dashboard-admin/ulasan?periode=semua&tampil=disembunyikan&buka=${id}`)
              }
            />
          )}
        </Tab>
      </div>
    </HalamanAdmin>
  );
};

export default Moderasi;

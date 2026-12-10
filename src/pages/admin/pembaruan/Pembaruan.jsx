import { useNavigate, useSearchParams } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import Tab from '@components/Tab';
import TabPerbaruiData from './components/TabPerbaruiData';
import TabUpdateAnalisis from './components/TabUpdateAnalisis';

const TAB = [
  { nilai: 'perbarui-data', label: 'Perbarui Data' },
  { nilai: 'analisis', label: 'Update Analisis' },
  { nilai: 'riwayat', label: 'Riwayat' },
];

// SEMENTARA: isi tab Riwayat (6.5)
const BelumDibuat = ({ langkah }) => (
  <section className="rounded-kotak border border-garis bg-putih p-6 text-14 text-teks-2">
    Tab ini dibuat di langkah {langkah}.
  </section>
);

// Pembaruan Data (A7): tab di URL (?tab=), pekerjaan yang dibuka di URL (?pekerjaan=<id>) agar
// refresh dan tautan langsung tetap menampilkan kemajuan (fitur_perbarui_data.md 13)
const Pembaruan = () => {
  const [cari, setCari] = useSearchParams();
  const navigate = useNavigate();
  const tab = TAB.some((t) => t.nilai === cari.get('tab')) ? cari.get('tab') : 'perbarui-data';
  const idPekerjaan = Number(cari.get('pekerjaan')) || null;

  const ubah = (perubahan) =>
    setCari(
      (lama) => {
        const baru = new URLSearchParams(lama);
        Object.entries(perubahan).forEach(([kunci, nilai]) =>
          nilai === null ? baru.delete(kunci) : baru.set(kunci, String(nilai)),
        );
        return baru;
      },
      { replace: true },
    );

  return (
    <HalamanAdmin eyebrow="Data" judul="Pembaruan Data">
      <div className="flex w-full max-w-[1240px] flex-col gap-5">
        <Tab
          daftar={TAB}
          aktif={tab}
          onGanti={(nilai) =>
            ubah({ tab: nilai === 'perbarui-data' ? null : nilai, pekerjaan: null })
          }
          label="Bagian Pembaruan Data"
          gaya="garis"
        >
          {tab === 'perbarui-data' && (
            <TabPerbaruiData
              idPekerjaan={idPekerjaan}
              onBukaPekerjaan={(id) => ubah({ pekerjaan: id })}
              onKeAnalisis={() => ubah({ tab: 'analisis', pekerjaan: null })}
            />
          )}
          {tab === 'analisis' && (
            <TabUpdateAnalisis
              idPekerjaan={idPekerjaan}
              onBukaPekerjaan={(id) => ubah({ pekerjaan: id })}
              onBukaUlasanGagal={(id) =>
                navigate(`/dashboard-admin/ulasan?analisis=gagal&pekerjaan=${id}`)
              }
            />
          )}
          {tab === 'riwayat' && <BelumDibuat langkah="6.5" />}
        </Tab>
      </div>
    </HalamanAdmin>
  );
};

export default Pembaruan;

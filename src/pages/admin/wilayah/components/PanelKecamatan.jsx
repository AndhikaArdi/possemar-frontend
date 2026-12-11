import GrafikTren from '@admin/components/GrafikTren';
import KartuKpi from '@admin/components/KartuKpi';
import ProfilAspek from '@admin/components/ProfilAspek';
import KeadaanMuat from '@components/KeadaanMuat';
import Tombol from '@components/Tombol';
import { labelPendekAspek } from '@data/aspek';
import { angka } from '@helpers/format';
import { MAKS_BANDING } from '@helpers/wilayahAdmin';
import { useDetailWilayahAdmin } from '@hooks/data/admin/analitik';

// Panel kecamatan terpilih (fitur_admin_peta_wilayah.md 2.1, A-23 dengan aspek terpilih): angka,
// 10 skor aspek vs rata-rata kota, tren % negatif 12 bulan, 3 kantor pos terendah, dan tombol
const PanelKecamatan = ({ id, filter, aspek, banding, onLihatUlasan, onEkspor, onBandingkan }) => {
  const detail = useDetailWilayahAdmin(id, { ...filter, aspek });
  const label = labelPendekAspek(aspek);
  const sudah = banding.includes(id);
  const penuh = banding.length >= MAKS_BANDING;

  const isi = () => {
    if (detail.isError) return <KeadaanMuat jenis="galat" onCobaLagi={() => detail.refetch()} />;
    if (detail.isPending) return <KeadaanMuat jenis="memuat" />;
    const d = detail.data;
    const k = d.kecamatan;
    const n = new Map(k.aspek.map((a) => [a.aspek, a.n]));
    return (
      <>
        <div>
          <p className="text-12 text-teks-2">Kecamatan terpilih</p>
          <h2 id="judul-panel-kecamatan" className="mt-0.5 text-[20px] font-extrabold">
            Kec. {k.nama}
          </h2>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <KartuKpi varian="sisip" label="Kantor pos" nilaiTeks={angka(k.jumlah_kantor)} />
          <KartuKpi varian="sisip" label="Ulasan" nilaiTeks={angka(k.jumlah_ulasan)} />
          <KartuKpi
            varian="sisip"
            label="Rating"
            angka={{ ...k.rating_rata, perubahan: null }}
            jenis="rating"
          />
        </div>
        <ProfilAspek
          judul="Skor aspek"
          baris={d.banding_kota.map((b) => ({
            aspek: b.aspek,
            skor: b.skor,
            n: n.get(b.aspek),
            pembanding: b.skor_kota,
          }))}
        />
        <div className="flex flex-col gap-1.5">
          <p className="text-12 text-teks-2">% sebutan negatif {label.toLowerCase()}, 12 bulan</p>
          <GrafikTren
            judul={`% sebutan negatif ${label} per bulan, Kec. ${k.nama}`}
            titik={d.tren_negatif}
            garis={{ kunci: 'persen_negatif', label: '% sebutan negatif' }}
            ringkas
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <p className="text-12 text-teks-2">
            Kantor pos dengan skor {label.toLowerCase()} terendah
          </p>
          {d.kantor_terendah.length === 0 ? (
            <p className="text-13 text-teks-2">Belum ada kantor pos dengan data cukup.</p>
          ) : (
            <ol className="flex flex-col gap-1.5">
              {d.kantor_terendah.map((t) => (
                <li key={t.id} className="flex justify-between gap-3 text-14">
                  <span className="min-w-0 truncate">{t.nama}</span>
                  <strong className="shrink-0 text-peringatan-teks-2">
                    {angka(t.skor)}{' '}
                    <span className="font-medium text-teks-2">· {angka(t.n)} sebutan</span>
                  </strong>
                </li>
              ))}
            </ol>
          )}
        </div>
      </>
    );
  };

  return (
    <section
      aria-labelledby="judul-panel-kecamatan"
      className="flex min-w-0 flex-[2_1_360px] flex-col gap-3.5 rounded-kotak border border-garis bg-putih p-5"
    >
      {isi()}
      <div className="mt-auto flex flex-wrap gap-2">
        <Tombol onClick={onLihatUlasan} className="flex-[1_1_150px]">
          Lihat ulasan negatif
        </Tombol>
        <Tombol varian="sekunder" onClick={onEkspor} className="flex-[1_1_120px]">
          Ekspor kecamatan ini
        </Tombol>
        <Tombol
          varian="sekunder"
          onClick={onBandingkan}
          disabled={sudah || penuh}
          className="flex-[1_1_120px]"
        >
          {sudah
            ? 'Sudah dibandingkan'
            : penuh
              ? `Bandingkan (maks. ${MAKS_BANDING})`
              : 'Bandingkan'}
        </Tombol>
      </div>
    </section>
  );
};

export default PanelKecamatan;

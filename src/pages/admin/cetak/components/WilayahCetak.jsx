import Heatmap from '@admin/components/Heatmap';
import ProfilAspek from '@admin/components/ProfilAspek';
import { TEKS_DATA_KURANG, adaData } from '@helpers/angkaAdmin';
import { angka } from '@helpers/format';

const SEL = 'border-b border-garis-pemisah py-1.5 pr-2';

// Bagian wilayah PDF menurut cakupan (fitur_admin_ekspor.md 3 no. 4; bentuk A-28 `wilayah`):
// kota → heatmap kecamatan × aspek; kecamatan → profil vs rata-rata kota; kantor pos → profil
// aspek; aspek → tabel skor per kecamatan (terendah di atas). Dipisah dari LaporanCetak karena
// ukuran berkas.
const WilayahCetak = ({ info, wilayah }) => {
  if (wilayah.heatmap) {
    return (
      <div style={{ zoom: 0.9 }}>
        <Heatmap
          judul="Skor aspek per kecamatan"
          baris={wilayah.heatmap.map((h) => ({ id: h.kecamatan_id, nama: h.nama, aspek: h.aspek }))}
          ringkas
        />
      </div>
    );
  }
  if (wilayah.banding_kota) {
    return (
      <ProfilAspek
        judul={`Skor aspek ${info.label_cakupan}`}
        baris={wilayah.banding_kota.map((b) => ({
          aspek: b.aspek,
          skor: b.skor,
          n: b.skor === null ? 0 : undefined,
          pembanding: b.skor_kota,
        }))}
      />
    );
  }
  if (wilayah.aspek) {
    return (
      <ProfilAspek
        judul="Skor aspek kantor pos"
        baris={wilayah.aspek.map((a) => ({
          aspek: a.aspek,
          skor: a.skor,
          n: a.n,
          pembanding: null,
        }))}
        judulSelisih=""
      />
    );
  }
  const urut = [...(wilayah.per_kecamatan ?? [])].sort(
    (a, b) => (a.skor ?? 101) - (b.skor ?? 101) || a.nama.localeCompare(b.nama),
  );
  return (
    <table className="w-full text-13">
      <thead className="text-left text-12 text-teks-2">
        <tr>
          <th className={SEL}>Kecamatan</th>
          <th className={`${SEL} text-right`}>Skor</th>
          <th className={`${SEL} text-right`}>Sebutan</th>
        </tr>
      </thead>
      <tbody>
        {urut.map((k) => (
          <tr key={k.kecamatan_id}>
            <td className={SEL}>{k.nama}</td>
            <td className={`${SEL} text-right font-bold`}>
              {adaData(k.skor, k.n) ? angka(k.skor) : TEKS_DATA_KURANG}
            </td>
            <td className={`${SEL} text-right`}>{angka(k.n)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default WilayahCetak;

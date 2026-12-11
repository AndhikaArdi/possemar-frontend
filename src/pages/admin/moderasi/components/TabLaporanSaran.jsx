import Tab from '@components/Tab';
import { BAGIAN_SARAN } from '@helpers/moderasi';
import PesanMasuk from './PesanMasuk';
import RiwayatBalasan from './RiwayatBalasan';

// Tab Laporan & Saran (2.3): dua bagian, Pesan masuk dan Riwayat balasan (`bagian` di URL).
// Ganti bagian menutup tiket yang terbuka.
const TabLaporanSaran = ({ p, jumlahBelum, onUbah }) => (
  <Tab
    gaya="pil"
    gulir
    jarak="lega"
    label="Bagian Laporan & Saran"
    daftar={BAGIAN_SARAN}
    aktif={p.bagian}
    onGanti={(bagian) => onUbah({ bagian, buka: null, admin: null })}
  >
    {p.bagian === 'masuk' ? (
      <PesanMasuk p={p} jumlahBelum={jumlahBelum} onUbah={onUbah} />
    ) : (
      <RiwayatBalasan p={p} onUbah={onUbah} />
    )}
  </Tab>
);

export default TabLaporanSaran;

import { Link } from 'react-router';
import { waktuRelatif } from '@helpers/format';
import { pathInternal } from '@helpers/tautan';
import Ikon from '@components/Ikon';
import { jenisNotifikasi } from '@data/notifikasi';

const ItemNotifikasi = ({ notif, onPilih }) => {
  const baru = !notif.dibaca_pada;
  const jenis = jenisNotifikasi(notif.jenis);
  return (
    <li>
      <Link
        to={pathInternal(notif.tautan, '/profil/notifikasi')}
        onClick={() => onPilih(notif)}
        className={`flex items-start gap-3 rounded-isian p-2.5 text-teks hover:bg-gading ${baru ? 'bg-belum-dibaca' : ''}`}
      >
        <span
          aria-hidden="true"
          className={`flex size-9 shrink-0 items-center justify-center rounded-isian ${jenis.warna}`}
        >
          <Ikon nama={jenis.ikon} />
        </span>
        <span className="flex min-w-0 flex-auto flex-col gap-0.5">
          {baru && <span className="sr-only">Belum dibaca: </span>}
          <span className={`text-14 leading-[1.45] ${baru ? 'font-bold' : 'font-medium'}`}>
            {notif.isi}
          </span>
          <span className="text-12 text-teks-2">{waktuRelatif(notif.dibuat_pada)}</span>
        </span>
        {baru && (
          <span aria-hidden="true" className="mt-1.5 size-2.5 shrink-0 rounded-full bg-badge" />
        )}
      </Link>
    </li>
  );
};

// Daftar notifikasi sesuai keadaan: kerangka saat memuat, pesan + Coba lagi saat galat
const DaftarPanel = ({ keadaan, notifikasi, onPilih, onMuatUlang }) => {
  if (keadaan === 'memuat') {
    return (
      <div role="status" className="flex flex-col gap-2 px-4 py-3">
        <span className="sr-only">Memuat notifikasi</span>
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className="h-12 animate-kedip rounded-isian bg-kerangka"
          />
        ))}
      </div>
    );
  }
  if (keadaan === 'galat') {
    return (
      <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
        <p role="alert" className="text-14 text-teks-2">
          Notifikasi gagal dimuat.
        </p>
        <button
          type="button"
          onClick={onMuatUlang}
          className="min-h-11 rounded-tombol px-3 text-14 font-bold text-sogan hover:text-sogan-tua"
        >
          Coba lagi
        </button>
      </div>
    );
  }
  if (notifikasi.length === 0) {
    return <p className="px-4 py-6 text-center text-14 text-teks-2">Belum ada notifikasi.</p>;
  }
  return (
    <ul className="flex flex-col px-1.5">
      {notifikasi.map((n) => (
        <ItemNotifikasi key={n.id} notif={n} onPilih={onPilih} />
      ))}
    </ul>
  );
};

const PanelNotifikasi = ({
  notifikasi,
  keadaan = 'siap',
  onMuatUlang,
  jumlahBelumDibaca,
  onPilih,
  onTandaiSemua,
  onTutup,
  tampilJudul = true,
}) => (
  <div className="flex flex-col">
    <div
      className={`flex items-center gap-3 ${tampilJudul ? 'justify-between px-4 pt-3.5 pb-2.5' : 'justify-end'}`}
    >
      {tampilJudul && <strong className="text-16">Notifikasi</strong>}
      {notifikasi.length > 0 && (
        <button
          type="button"
          aria-disabled={jumlahBelumDibaca === 0}
          onClick={() => jumlahBelumDibaca > 0 && onTandaiSemua()}
          className="min-h-9 rounded-tombol px-1 text-13 font-bold text-sogan hover:text-sogan-tua aria-disabled:cursor-default aria-disabled:text-teks-2"
        >
          Tandai semua dibaca
        </button>
      )}
    </div>
    <DaftarPanel
      keadaan={keadaan}
      notifikasi={notifikasi}
      onPilih={onPilih}
      onMuatUlang={onMuatUlang}
    />
    <Link
      to="/profil/notifikasi"
      onClick={onTutup}
      className="mt-1.5 flex min-h-[46px] items-center justify-center border-t border-garis-pemisah text-14 font-bold text-sogan hover:text-sogan-tua"
    >
      Lihat semua notifikasi
    </Link>
  </div>
);

export default PanelNotifikasi;

import { useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Lencana from '@components/Lencana';
import Tombol from '@components/Tombol';
import { BATAS } from '@data/batas';
import { KETERANGAN_PERAN, LABEL_PERAN, WARNA_PERAN } from '@data/menuAdmin';
import { inisial } from '@helpers/avatar';
import { tanggalJam } from '@helpers/format';
import { beritahu } from '@helpers/notifikasi';
import { galatIsianServer, periksaTeks } from '@helpers/validasi';
import { useUbahProfilAdmin } from '@hooks/data/admin/akun';

// Data akun admin: nama (bisa diubah, A-04), email dan peran (hanya dibaca)
const KartuDataAkun = ({ admin }) => {
  const ubah = useUbahProfilAdmin();
  const [nama, setNama] = useState(admin.nama);
  const [galat, setGalat] = useState(null);
  const berubah = nama.trim() !== admin.nama;

  const simpan = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const pesan = periksaTeks(nama, BATAS.namaAdmin);
    setGalat(pesan);
    if (pesan) {
      form.elements.namedItem('nama')?.focus();
      return;
    }
    try {
      const { data } = await ubah.mutateAsync({ nama: nama.trim() });
      setNama(data.nama);
      beritahu.berhasil('Nama disimpan.');
    } catch (g) {
      if (g?.kode === 'VALIDASI_GAGAL') setGalat(galatIsianServer(g).nama ?? g.pesan);
      else beritahu.galat(g);
    }
  };

  return (
    <section
      aria-labelledby="judul-data-akun"
      className="flex flex-[1_1_420px] flex-col gap-4 rounded-kotak border border-garis bg-putih p-[22px]"
    >
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="flex size-14 shrink-0 items-center justify-center rounded-full bg-emas-muda text-19 font-extrabold text-gelap"
        >
          {inisial(admin.nama)}
        </span>
        <div>
          <h2 id="judul-data-akun" className="text-18 font-extrabold">
            Data akun
          </h2>
          <p className="text-13 text-teks-2">
            {admin.terakhir_masuk_pada
              ? `Terakhir masuk ${tanggalJam(admin.terakhir_masuk_pada)}`
              : 'Belum ada catatan masuk'}
          </p>
        </div>
      </div>

      <form noValidate onSubmit={simpan} aria-label="Data akun" className="flex flex-col gap-4">
        <IsianTeks
          name="nama"
          label="Nama"
          autoComplete="name"
          value={nama}
          onChange={(e) => {
            setNama(e.target.value);
            setGalat(null);
          }}
          galat={galat}
          keterangan="Tampil di Log Aktivitas dan catatan moderasi."
        />
        <IsianTeks
          name="email"
          label="Email"
          type="email"
          value={admin.email}
          readOnly
          keterangan="Email tidak bisa diubah sendiri; minta superuser bila perlu diganti."
        />
        <div className="flex flex-col gap-1.5">
          <span className="text-13 font-bold">Peran</span>
          <span className="flex flex-wrap items-center gap-2.5">
            <Lencana warna={WARNA_PERAN[admin.peran]}>{LABEL_PERAN[admin.peran]}</Lencana>
            <span className="text-13 text-teks-isi">
              {KETERANGAN_PERAN[admin.peran]} Peran hanya bisa diubah superuser.
            </span>
          </span>
        </div>
        <div>
          <Tombol type="submit" memproses={ubah.isPending} disabled={!berubah}>
            Simpan nama
          </Tombol>
        </div>
      </form>
    </section>
  );
};

export default KartuDataAkun;

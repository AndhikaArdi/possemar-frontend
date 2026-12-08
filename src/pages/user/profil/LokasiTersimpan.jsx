import KolomPilihan from '@components/KolomPilihan';
import { KECAMATAN } from '@data/kecamatan';
import { beritahu } from '@helpers/notifikasi';
import { useSimpanLokasi } from '@hooks/data/saya';
import { useSesiUserStore } from '@stores/sesiUser';

const PILIHAN = [
  { nilai: '', label: 'Tidak ada' },
  ...KECAMATAN.map((k) => ({ nilai: String(k.id), label: `Kec. ${k.nama}` })),
];

// Menu Lokasi tersimpan: tersimpan begitu dipilih. Selama menyimpan, pilihan baru langsung
// tampil; bila gagal kembali ke nilai di server (galat tampil sebagai toast).
const LokasiTersimpan = () => {
  const tersimpan = useSesiUserStore((s) => s.pengguna?.lokasi_tersimpan?.kecamatan_id ?? null);
  const simpan = useSimpanLokasi();
  const nilai = simpan.isPending ? simpan.variables.kecamatan_id : tersimpan;

  const ubah = (e) => {
    const id = e.target.value ? Number(e.target.value) : null;
    simpan.mutate(
      { kecamatan_id: id },
      { onSuccess: () => beritahu.berhasil('Lokasi tersimpan diperbarui') },
    );
  };

  return (
    <section aria-labelledby="judul-lokasi" className="flex flex-col gap-5">
      <div>
        <h1 id="judul-lokasi" className="mb-1.5 text-28 font-extrabold">
          Lokasi tersimpan
        </h1>
        <p className="text-14 text-teks-2">
          Peta dan daftar langsung terbuka di kecamatan ini. Dipakai juga di Let&apos;s Review.
        </p>
      </div>
      <div className="flex max-w-[480px] flex-col gap-2 rounded-kartu border border-garis bg-putih p-6">
        <KolomPilihan
          label="Kecamatan"
          pilihan={PILIHAN}
          value={nilai === null ? '' : String(nilai)}
          onChange={ubah}
          aria-busy={simpan.isPending || undefined}
          keterangan='Pilih "Tidak ada" untuk melepas lokasi tersimpan.'
        />
        <p role="status" className="min-h-5 text-13 text-teks-2">
          {simpan.isPending ? 'Menyimpan…' : ''}
        </p>
      </div>
    </section>
  );
};

export default LokasiTersimpan;

import KartuKpi from '@admin/components/KartuKpi';
import { angka, usd } from '@helpers/format';

// Angka hasil satu run Perbarui Data yang selesai: dipakai layar hasil (2.4) dan detail run di
// Riwayat (4). `disetujui` dan `ulasanTampil` ({sesudah, sebelum}) hanya diisi Riwayat.
const RingkasanPerbarui = ({ pekerjaan, disetujui = null, ulasanTampil = null }) => {
  const r = pekerjaan.ringkasan ?? {};
  const banding = pekerjaan.banding_run_sebelumnya;
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
        <KartuKpi varian="sisip" label="Review baru" nilaiTeks={`+${angka(r.review_baru)}`} />
        <KartuKpi varian="sisip" label="Berubah teks" nilaiTeks={angka(r.review_berubah)} />
        <KartuKpi
          varian="sisip"
          label="Tidak muncul lagi"
          nilaiTeks={angka(r.review_hilang)}
          keterangan="disembunyikan, tidak dihapus"
        />
        <KartuKpi
          varian="sisip"
          label="Tempat ditahan"
          nilaiTeks={angka(r.ditahan)}
          keterangan={
            disetujui !== null && r.ditahan > 0 ? `${angka(disetujui)} disetujui` : undefined
          }
        />
        <KartuKpi
          varian="sisip"
          label="Biaya akhir"
          nilaiTeks={usd(pekerjaan.biaya_usd)}
          keterangan={
            pekerjaan.batas_biaya_usd ? `dari batas ${usd(pekerjaan.batas_biaya_usd)}` : undefined
          }
        />
        {ulasanTampil && (
          <KartuKpi
            varian="sisip"
            label="Ulasan Google tampil"
            nilaiTeks={angka(ulasanTampil.sesudah)}
            keterangan={
              ulasanTampil.sebelum !== null
                ? `${ulasanTampil.sesudah >= ulasanTampil.sebelum ? 'naik' : 'turun'} dari ${angka(ulasanTampil.sebelum)}`
                : undefined
            }
          />
        )}
      </div>
      {banding && (
        <p className="text-13 text-teks-2">
          Run sebelumnya: +{angka(banding.review_baru)} baru, {angka(banding.review_hilang)} hilang,
          biaya {usd(banding.biaya_usd)}.
        </p>
      )}
    </>
  );
};

export default RingkasanPerbarui;

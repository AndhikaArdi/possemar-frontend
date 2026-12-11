import { angka, usd } from '@helpers/format';
import { useTempatLangsung } from '@hooks/data/admin/pekerjaan';
import Linimasa from './Linimasa';
import PerubahanReview from './PerubahanReview';
import RingkasanPerbarui from './RingkasanPerbarui';
import TabelTempatLangsung from './TabelTempatLangsung';

// Detail satu run Perbarui Data di Riwayat (fitur_admin_pembaruan_data.md 4): ringkasan, tabel per
// Place ID (angka akhir, termasuk tempat ditahan dan keputusannya), perubahan review, linimasa,
// biaya dan event Apify, perbandingan dengan run sebelumnya.
const DetailPerbarui = ({ pekerjaan, perkembangan }) => {
  const tempat = useTempatLangsung(pekerjaan.id);
  const baris = tempat.data?.baris ?? [];
  const selesai = pekerjaan.status === 'selesai';
  const apify = pekerjaan.scraping?.apify;
  const urut = perkembangan ?? [];
  const posisi = urut.findIndex((x) => x.pekerjaan_id === pekerjaan.id);
  const ulasanTampil =
    posisi >= 0
      ? {
          sesudah: urut[posisi].ulasan_google_tampil,
          sebelum: posisi > 0 ? urut[posisi - 1].ulasan_google_tampil : null,
        }
      : null;

  return (
    <>
      {selesai && (
        <RingkasanPerbarui
          pekerjaan={pekerjaan}
          disetujui={baris.filter((b) => b.status === 'disetujui').length}
          ulasanTampil={ulasanTampil}
        />
      )}

      <TabelTempatLangsung tempat={tempat} tahap={null} berjalan={false} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,1fr)]">
        {selesai ? (
          <PerubahanReview
            pekerjaanId={pekerjaan.id}
            kantor={baris.map((b) => b.kantor).sort((a, b) => a.nama.localeCompare(b.nama, 'id'))}
          />
        ) : (
          <p className="text-14 text-teks-2">Run ini tidak mengubah review.</p>
        )}
        <div className="flex flex-col gap-5">
          <Linimasa daftar={pekerjaan.linimasa ?? []} />
          <section aria-labelledby="judul-biaya-apify" className="flex flex-col gap-2 text-14">
            <h3 id="judul-biaya-apify" className="text-15 font-extrabold">
              Biaya dan event Apify
            </h3>
            <p>
              <strong>{usd(pekerjaan.biaya_usd)}</strong>
              {pekerjaan.batas_biaya_usd ? ` dari batas ${usd(pekerjaan.batas_biaya_usd)}` : ''}
              {apify?.run_id && (
                <>
                  {' '}
                  · run <code className="font-mono text-13">{apify.run_id}</code>
                </>
              )}
            </p>
            {apify?.event_berbayar && (
              <dl className="flex flex-col gap-1 text-13">
                {Object.entries(apify.event_berbayar).map(([nama, jumlah]) => (
                  <div key={nama} className="flex justify-between gap-3">
                    <dt className="font-mono text-teks-2">{nama}</dt>
                    <dd className="tabular-nums">{angka(jumlah)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        </div>
      </div>
    </>
  );
};

export default DetailPerbarui;

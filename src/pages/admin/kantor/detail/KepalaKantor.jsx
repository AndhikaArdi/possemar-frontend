import { Link, useHref } from 'react-router';
import FotoKantor from '@components/FotoKantor';
import Lencana from '@components/Lencana';
import Tombol from '@components/Tombol';
import { cariKecamatan } from '@data/kecamatan';
import { tanggalPendek } from '@helpers/format';
import { penandaKantor } from '@helpers/kantorAdmin';
import { pendekkanPlaceId } from '@helpers/pekerjaan';

const TAUTAN =
  'inline-flex min-h-10 items-center justify-center rounded-tombol px-4 text-14 font-bold no-underline';

// Kepala detail kantor pos (fitur_admin_analisis_kantor.md 2): foto, nama + penanda, alamat,
// Place ID, data diperbarui; tautan sisi user (tab baru), Ubah data (Admin/Superuser), Ekspor.
// Kantor disembunyikan: lencana, tanpa tautan sisi user (halamannya 404 untuk user).
const KepalaKantor = ({ kantor, penanda, bolehKelola, onEkspor }) => {
  const alamatUser = useHref(`/kantor-pos/${kantor.id}`);
  const kec = cariKecamatan(kantor.kecamatan_id);
  return (
    <section
      aria-labelledby="judul-kantor"
      className="flex flex-wrap items-start gap-5 rounded-kotak border border-garis bg-putih p-5"
    >
      <FotoKantor
        src={kantor.foto_url}
        className="h-[120px] w-[180px] shrink-0 rounded-isian"
        ukuranIkon={36}
      />
      <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="judul-kantor" className="text-[22px] leading-tight font-extrabold">
            {kantor.nama}
          </h2>
          {kantor.disembunyikan && <Lencana warna="gelap">Disembunyikan dari sisi user</Lencana>}
          {penandaKantor(penanda).map((t) => (
            <Lencana key={t.kunci} warna={t.warna}>
              {t.label}
            </Lencana>
          ))}
        </div>
        <p className="text-14 text-teks-isi">
          {[kantor.alamat, kec ? `Kec. ${kec.nama}` : 'Belum punya kecamatan']
            .filter(Boolean)
            .join(' · ')}
        </p>
        {kantor.place_id && (
          <p className="font-mono text-12 text-teks-2">
            Place ID <span title={kantor.place_id}>{pendekkanPlaceId(kantor.place_id)}</span>
          </p>
        )}
        <p className="text-13 text-teks-2">
          Data diperbarui{' '}
          {kantor.terakhir_discrape_pada ? tanggalPendek(kantor.terakhir_discrape_pada) : '–'}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        {!kantor.disembunyikan && (
          <a
            href={alamatUser}
            target="_blank"
            rel="noopener noreferrer"
            className={`${TAUTAN} border border-garis-isian bg-putih text-teks hover:bg-gading`}
          >
            Lihat di sisi user ↗<span className="sr-only"> (tab baru)</span>
          </a>
        )}
        {bolehKelola && (
          <Link
            to={`/dashboard-admin/data-kantor-pos?ubah=${kantor.id}`}
            className={`${TAUTAN} border border-garis-isian bg-putih text-teks hover:bg-gading`}
          >
            Ubah data
          </Link>
        )}
        <Tombol onClick={onEkspor}>Ekspor kantor pos ini (PDF / Excel)</Tombol>
      </div>
    </section>
  );
};

export default KepalaKantor;

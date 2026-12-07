import { useId, useState } from 'react';
import { Link, useLocation } from 'react-router';
import FotoKantor from '@components/FotoKantor';
import Tombol from '@components/Tombol';
import { cariKecamatan } from '@data/kecamatan';
import { alamatLengkap, angka, desimal } from '@helpers/format';
import { statusBuka } from '@helpers/statusBuka';
import { alamatMasuk, tautanRute } from '@helpers/tautan';
import { useHapusFavorit, useTambahFavorit } from '@hooks/data/saya';
import DialogLaporkan from './DialogLaporkan';

const IkonHati = ({ penuh }) => (
  <svg
    aria-hidden="true"
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill={penuh ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2"
  >
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
  </svg>
);

// Selama permintaan berjalan, tombol sudah menampilkan keadaan tujuan; bila gagal, kembali ke
// keadaan dari server (pesan galat lewat toast)
const TombolFavorit = ({ kantorId, favoritServer }) => {
  const tambah = useTambahFavorit();
  const hapus = useHapusFavorit();
  const memproses = tambah.isPending || hapus.isPending;
  const favorit = tambah.isPending ? true : hapus.isPending ? false : favoritServer;

  return (
    <button
      type="button"
      aria-pressed={favorit}
      aria-busy={memproses || undefined}
      onClick={() => {
        if (!memproses) (favorit ? hapus : tambah).mutate(kantorId);
      }}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-[18px] text-15 font-semibold ${favorit ? 'border-sogan bg-chip-aktif text-sogan-tua' : 'border-garis-tombol bg-putih text-teks hover:bg-gading'}`}
    >
      <IkonHati penuh={favorit} />
      Favorit
    </button>
  );
};

// Tamu: tombol tetap tampil tetapi nonaktif, dengan catatan dan tautan Masuk
const LaporkanDataTempat = ({ kantor, login }) => {
  const lokasi = useLocation();
  const idCatatan = useId();
  const [terbuka, setTerbuka] = useState(false);
  return (
    <>
      <p className="mt-1.5 text-13 text-teks-2">
        Data salah?{' '}
        <button
          type="button"
          onClick={() => setTerbuka(true)}
          disabled={!login}
          aria-describedby={login ? undefined : idCatatan}
          className="font-semibold text-sogan underline underline-offset-2 hover:text-sogan-tua disabled:cursor-not-allowed disabled:text-teks-2 disabled:no-underline"
        >
          Laporkan data tempat
        </button>
        {!login && (
          <span id={idCatatan} className="block sm:inline">
            {' '}
            <Link
              to={alamatMasuk(lokasi)}
              className="font-semibold text-sogan underline underline-offset-2 hover:text-sogan-tua"
            >
              Masuk
            </Link>{' '}
            untuk melaporkan data yang salah.
          </span>
        )}
      </p>
      {terbuka && (
        <DialogLaporkan
          mode="tempat"
          sasaran={{ id: kantor.id, nama: kantor.nama }}
          onTutup={() => setTerbuka(false)}
        />
      )}
    </>
  );
};

const KepalaLokasi = ({ kantor, login, onTulisUlasan }) => {
  const kecamatan = cariKecamatan(kantor.kecamatan_id);
  const buka = statusBuka(kantor.jam_operasional);
  const rute = tautanRute(kantor);

  return (
    <section
      aria-labelledby="judul-lokasi"
      className="flex flex-wrap overflow-hidden rounded-panel border border-garis bg-putih"
    >
      <div className="relative min-h-[220px] flex-[1_1_420px] md:min-h-[300px]">
        <FotoKantor src={kantor.foto_url} ukuranIkon={64} className="absolute inset-0 size-full" />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_6px_var(--color-putih),inset_0_0_0_8px_var(--color-emas)]"
        />
      </div>

      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-3.5 p-6 md:p-7">
        <h1 id="judul-lokasi" className="font-judul text-28 font-extrabold md:text-34">
          {kantor.nama}
        </h1>
        <p className="text-15 text-teks-2">{alamatLengkap(kantor, kecamatan?.nama)}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-15">
          {kantor.rating_rata === null ? (
            <span className="text-teks-2">Belum ada rating</span>
          ) : (
            <span>
              <span aria-hidden="true" className="text-bintang">
                ★
              </span>{' '}
              <strong>{desimal(kantor.rating_rata)}</strong> dari {angka(kantor.jumlah_ulasan)}{' '}
              ulasan
            </span>
          )}
          {buka.teks && (
            <span className={buka.buka ? 'font-bold text-buka' : 'font-semibold text-teks-2'}>
              {buka.teks}
            </span>
          )}
        </div>

        <div className="mt-1 flex flex-wrap gap-2">
          <Tombol onClick={onTulisUlasan}>Tulis ulasan</Tombol>
          {login && <TombolFavorit kantorId={kantor.id} favoritServer={kantor.saya.favorit} />}
          {rute && (
            <Tombol varian="sekunder" href={rute} target="_blank" rel="noopener noreferrer">
              Rute di Google Maps <span className="sr-only">(membuka tab baru)</span>
            </Tombol>
          )}
        </div>

        <LaporkanDataTempat kantor={kantor} login={login} />
      </div>
    </section>
  );
};

export default KepalaLokasi;

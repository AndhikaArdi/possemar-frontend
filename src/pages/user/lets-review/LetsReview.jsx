import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import Bintang from '@components/Bintang';
import FotoKantor from '@components/FotoKantor';
import KeadaanMuat from '@components/KeadaanMuat';
import Modal from '@components/Modal';
import Tab from '@components/Tab';
import Tombol from '@components/Tombol';
import { cariKecamatan } from '@data/kecamatan';
import { alamatMasuk } from '@helpers/tautan';
import { useLetsReview } from '@hooks/data/publik';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';
import { useSesiUserStore } from '@stores/sesiUser';

const BATAS_KARTU = 8;
const TAB = [
  { nilai: 'acak', label: 'Acak' },
  { nilai: 'dekat', label: 'Dekat lokasi tersimpan' },
];
const KELAS_TAUTAN_KARTU =
  'mt-1.5 self-start text-14 font-bold text-sogan after:absolute after:inset-0 ' +
  'after:rounded-panel focus-visible:outline-none';

// Kartu saran: login → tautan ke form ulasan (?tulis=1); tamu → tombol yang membuka dialog Masuk
const KartuSaran = ({ kantor, alasan, login, onPilihTamu }) => {
  const kecamatan = kantor.kecamatan_id ? cariKecamatan(kantor.kecamatan_id) : null;
  const ajakan = (
    <>
      Tulis ulasan <span aria-hidden="true">→</span>
      <span className="sr-only"> untuk {kantor.nama}</span>
    </>
  );
  return (
    <article className="relative flex flex-col overflow-hidden rounded-panel border border-garis bg-putih transition-shadow hover:shadow-kartu has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sogan">
      <FotoKantor src={kantor.foto_url} className="h-[130px] w-full border-b-3 border-emas" />
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <h2 className="text-16 font-bold">{kantor.nama}</h2>
        <p className="text-13 text-teks-2">
          {kecamatan ? `Kec. ${kecamatan.nama}` : 'Kecamatan belum diketahui'}
        </p>
        <p className="flex flex-wrap items-center gap-1 text-13">
          {kantor.rating_rata === null ? (
            <span className="text-teks-2">Belum ada rating</span>
          ) : (
            <Bintang nilai={kantor.rating_rata} ringkas />
          )}
          <span aria-hidden="true">·</span>
          {alasan(kecamatan)}
        </p>
        {login ? (
          <Link to={`/kantor-pos/${kantor.id}?tulis=1`} className={KELAS_TAUTAN_KARTU}>
            {ajakan}
          </Link>
        ) : (
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => onPilihTamu(kantor)}
            className={`${KELAS_TAUTAN_KARTU} text-left`}
          >
            {ajakan}
          </button>
        )}
      </div>
    </article>
  );
};

// Tamu memilih kartu: masuk dulu, lalu kembali ke form ulasan kantor pos itu
const DialogMasukUlasan = ({ kantor, onTutup }) => (
  <Modal terbuka judul="Masuk untuk menulis ulasan" onTutup={onTutup}>
    <p className="text-15 leading-normal text-teks-2">
      Setelah masuk, kamu langsung dibawa ke bagian ulasan {kantor.nama}.
    </p>
    <div className="flex flex-col gap-1">
      <Tombol
        ukuran="besar"
        lebarPenuh
        ke={alamatMasuk({ pathname: `/kantor-pos/${kantor.id}`, search: '?tulis=1' })}
      >
        Masuk / Daftar
      </Tombol>
      <Tombol varian="teks" lebarPenuh ke={`/kantor-pos/${kantor.id}`} className="min-h-11">
        Lihat kantor pos tanpa masuk
      </Tombol>
      <Tombol varian="teks" lebarPenuh onClick={onTutup} className="min-h-11 text-teks-2">
        Tutup
      </Tombol>
    </div>
  </Modal>
);

// Let's Review: 8 kantor pos saran untuk diulas. Tab "Dekat lokasi tersimpan" hanya dirender
// untuk user login (?tab=dekat). Kantor pos yang sudah diulas dikecualikan oleh backend.
// Saran tidak diacak ulang diam-diam (mis. saat jendela kembali difokus); hanya lewat "Acak lagi"
// atau saat halaman dibuka lagi (cache dibuang begitu halaman ditinggalkan).
const LetsReview = () => {
  const status = useSesiUserStore((s) => s.status);
  const lokasi = useSesiUserStore((s) => s.pengguna?.lokasi_tersimpan ?? null);
  const [cari, setCari] = useSearchParams();
  const [dipilih, setDipilih] = useState(null);
  const login = status === 'login';
  const statusDiketahui = status === 'login' || status === 'tamu' || status === 'galat';
  const mode = login && cari.get('tab') === 'dekat' ? 'dekat' : 'acak';

  const query = useLetsReview(
    { mode, batas: BATAS_KARTU },
    { enabled: statusDiketahui, staleTime: Infinity, gcTime: 0 },
  );
  const keadaan = useKeadaanMuat(query, { kosong: (d) => d.daftar.length === 0 });
  const meta = query.data?.meta;
  const jumlah = query.data?.daftar.length ?? 0;

  const gantiTab = (nilai) =>
    setCari(nilai === 'dekat' ? { tab: 'dekat' } : {}, { replace: true, preventScrollReset: true });
  const alasan = (kecamatan) =>
    mode === 'dekat' && kecamatan ? `di Kec. ${kecamatan.nama}` : 'acak';

  let penjelasan;
  if (mode === 'dekat') {
    penjelasan = lokasi
      ? `Dari kecamatan yang kamu simpan di profil: Kec. ${lokasi.nama}.`
      : 'Dari kecamatan yang kamu simpan di profil.';
  } else {
    penjelasan = login
      ? 'Acak dari semua kantor pos Kota Semarang yang belum kamu ulas.'
      : 'Acak dari semua kantor pos Kota Semarang. Tab "Dekat lokasi tersimpan" muncul setelah kamu masuk.';
  }

  let isi;
  if (keadaan === 'siap') {
    isi = (
      <>
        {mode === 'dekat' && jumlah < BATAS_KARTU && (
          <p className="text-13 text-teks-2">
            Hanya {jumlah} kantor pos di Kec. {lokasi?.nama} yang belum kamu ulas.
          </p>
        )}
        <ul
          aria-busy={query.isFetching || undefined}
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${query.isFetching ? 'opacity-60' : ''}`}
        >
          {query.data.daftar.map((k) => (
            <li key={k.id} className="flex">
              <div className="w-full">
                <KartuSaran kantor={k} alasan={alasan} login={login} onPilihTamu={setDipilih} />
              </div>
            </li>
          ))}
        </ul>
      </>
    );
  } else if (keadaan === 'kosong' && meta?.lokasi_tersimpan === false) {
    isi = (
      <KeadaanMuat
        jenis="kosong"
        judul="Lokasi tersimpan belum diatur"
        pesan="Simpan kecamatanmu di profil untuk melihat kantor pos terdekat."
        aksi={<Tombol ke="/profil/lokasi">Atur lokasi tersimpan</Tombol>}
      />
    );
  } else if (keadaan === 'kosong' && meta?.semua_sudah_diulas) {
    isi = (
      <KeadaanMuat
        jenis="kosong"
        judul={
          mode === 'dekat'
            ? `Kamu sudah mengulas semua kantor pos di Kec. ${lokasi?.nama}. Terima kasih!`
            : 'Kamu sudah mengulas semua kantor pos. Terima kasih!'
        }
        pesan={
          mode === 'dekat'
            ? 'Coba tab Acak untuk kantor pos di kecamatan lain.'
            : 'Ulasanmu bisa dilihat dan diedit di Profil → Ulasan saya.'
        }
      />
    );
  } else if (keadaan === 'kosong') {
    isi = (
      <KeadaanMuat
        jenis="kosong"
        judul="Belum ada kantor pos untuk disarankan"
        pesan="Coba lagi nanti."
      />
    );
  } else {
    isi = <KeadaanMuat jenis={keadaan} baris={4} onCobaLagi={() => query.refetch()} />;
  }

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-8 sm:px-6 sm:py-10">
      <header>
        <h1 className="font-judul text-28 font-extrabold sm:text-34">Let&apos;s Review</h1>
        <p className="mt-0.5 text-14 font-bold text-oker">
          Kirim &quot;surat&quot; ulasanmu untuk kantor pos di Semarang
        </p>
        <p className="mt-2 max-w-[640px] text-16 text-teks-2">
          Pernah ke salah satu kantor pos ini? Pilih satu, lalu tulis ulasanmu. Kantor pos yang
          sudah kamu ulas tidak ditampilkan lagi.
        </p>
      </header>

      <div className="mt-3">
        <Tab
          daftar={login ? TAB : TAB.slice(0, 1)}
          aktif={mode}
          onGanti={gantiTab}
          label="Sumber saran"
          gaya="pil"
          ujung={
            <Tombol
              varian="sekunder"
              onClick={() => query.refetch()}
              memproses={query.isFetching && keadaan === 'siap'}
              disabled={keadaan !== 'siap'}
            >
              Acak lagi
            </Tombol>
          }
        >
          <div className="flex flex-col gap-4">
            <p className="text-13 text-teks-2">{penjelasan}</p>
            {isi}
          </div>
        </Tab>
      </div>

      {dipilih && <DialogMasukUlasan kantor={dipilih} onTutup={() => setDipilih(null)} />}
    </div>
  );
};

export default LetsReview;

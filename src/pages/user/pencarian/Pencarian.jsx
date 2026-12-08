import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { cariKecamatanKode } from '@data/kecamatan';
import {
  FILTER_KOSONG,
  alamatCari,
  bacaParamCari,
  cariKantor,
  jumlahFilterAktif,
  kalimatHasil,
} from '@helpers/filterPencarian';
import { useKecamatan, useRingkasanKantor, useStatistikWilayah } from '@hooks/data/publik';
import { useIdFavorit } from '@hooks/data/saya';
import { useKeadaanMuat } from '@hooks/useKeadaanMuat';
import { useLayarDesktop } from '@hooks/useLayarDesktop';
import { useSesiUserStore } from '@stores/sesiUser';
import BarisHasil from './components/BarisHasil';
import DaftarHasil from './components/DaftarHasil';
import KepalaHasil from './components/KepalaHasil';
import PetaHasil from './components/PetaHasil';

const Pencarian = () => {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const desktop = useLayarDesktop();
  const status = useSesiUserStore((s) => s.status);
  const lokasiTersimpan = useSesiUserStore((s) => s.pengguna?.lokasi_tersimpan ?? null);
  const [sorot, setSorot] = useState(null);
  const [tampilan, setTampilan] = useState('daftar');

  const login = status === 'login';
  const dariUrl = bacaParamCari(params);
  // Terdekat hanya untuk user login yang sudah menyimpan lokasi; selain itu urut rating
  const bolehTerdekat = login && Boolean(lokasiTersimpan);
  const filter =
    dariUrl.urutan === 'terdekat' && !bolehTerdekat ? { ...dariUrl, urutan: 'rating' } : dariUrl;
  const terdekat = filter.urutan === 'terdekat';

  const ringkasan = useRingkasanKantor();
  const kecamatan = useKecamatan({ enabled: terdekat });
  const idFavorit = useIdFavorit(login);
  const keadaanData = useKeadaanMuat(ringkasan);
  const statistik = useStatistikWilayah(undefined, { enabled: Boolean(filter.kecamatan) });

  const menungguAsal = terdekat && kecamatan.isPending;
  const asal = terdekat
    ? (kecamatan.data?.find((k) => k.id === lokasiTersimpan.kecamatan_id) ?? null)
    : null;
  const hasil =
    ringkasan.data && !menungguAsal
      ? cariKantor(ringkasan.data, filter, { asal: asal && { lat: asal.lat, lng: asal.lng } })
      : [];
  let keadaan = keadaanData === 'siap' && menungguAsal ? 'memuat' : keadaanData;
  if (keadaan === 'siap' && hasil.length === 0) keadaan = 'kosong';
  const adaHasil = keadaan === 'siap' || keadaan === 'kosong';

  const adaFilter = jumlahFilterAktif(filter) > 0;
  const sorotId = hasil.some((k) => k.id === sorot?.id) ? sorot.id : (hasil[0]?.id ?? null);
  const kantorSorot = hasil.find((k) => k.id === sorotId) ?? null;
  const dariPencarian = `${pathname}${search}`;

  const ubah = (baru) => navigate(alamatCari(baru), { replace: true });
  // Dari peta (klik kecamatan) atau tombol "Semua wilayah"; filter lain tetap
  const pilihKecamatan = (kode) =>
    ubah({ ...filter, kecamatan: kode ? (cariKecamatanKode(kode)?.id ?? null) : null });
  const totalKecamatan = filter.kecamatan
    ? (ringkasan.data ?? []).filter((k) => k.kecamatan_id === filter.kecamatan).length
    : 0;
  const statistikKecamatan =
    statistik.data?.find((w) => w.kecamatan_id === filter.kecamatan) ?? null;

  // Dari daftar: pin disorot dan peta digeser bila pin di luar tampilan
  const sorotDariDaftar = (id) => {
    const k = hasil.find((x) => x.id === id);
    setSorot((s) =>
      s?.id === id && s.dari === 'daftar' ? s : { id, dari: 'daftar', lat: k.lat, lng: k.lng },
    );
  };
  // Dari pin: baris disorot dan digulir ke tampilan
  const sorotDariPeta = (id) => setSorot((s) => ({ id, dari: 'peta', n: (s?.n ?? 0) + 1 }));
  const fokusPeta =
    sorot?.dari === 'daftar' && Number.isFinite(sorot.lat) && Number.isFinite(sorot.lng)
      ? sorot
      : null;

  // Desktop: satu kartu (filter, chip, daftar, peta) di atas latar bertitik, 24 px dari footer.
  // Ponsel: penuh selebar layar, footer menempel.
  return (
    <div className="flex flex-col lg:px-6 lg:pt-4 lg:pb-6">
      <h1 className="sr-only">Hasil pencarian{filter.q ? ` untuk “${filter.q}”` : ''}</h1>

      <div className="flex flex-col lg:overflow-hidden lg:rounded-kartu lg:border lg:border-garis lg:bg-putih lg:shadow-kartu">
        <KepalaHasil
          filter={filter}
          onUbah={ubah}
          login={login}
          adaLokasi={Boolean(lokasiTersimpan)}
          desktop={desktop}
          jumlahHasil={adaHasil ? hasil.length : null}
          tampilan={tampilan}
          onTampilan={setTampilan}
        />

        <div className="flex flex-col lg:h-[calc(100dvh-104px)] lg:min-h-[520px] lg:flex-row">
          {(desktop || tampilan === 'daftar') && (
            <section
              aria-label="Daftar hasil"
              className="flex min-h-0 flex-col bg-putih lg:w-[440px] lg:shrink-0 lg:border-r lg:border-garis xl:w-[520px]"
            >
              <p
                aria-live="polite"
                className="min-h-[50px] border-b border-garis-pemisah px-5 py-3.5 text-14 text-teks-2"
              >
                {adaHasil && kalimatHasil(hasil.length, filter, { namaAsal: asal?.nama ?? null })}
              </p>
              {/* relative: teks pembaca layar (sr-only, absolute) di baris bawah ikut terkurung di
                  daftar yang bergulir; tanpanya halaman memanjang di bawah footer */}
              <div className="relative lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                <DaftarHasil
                  keadaan={keadaan}
                  hasil={hasil}
                  aspek={filter.aspek}
                  sorotId={sorotId}
                  gulirKe={sorot?.dari === 'peta' ? sorot : null}
                  dariPencarian={dariPencarian}
                  adaFilter={adaFilter}
                  onSorot={sorotDariDaftar}
                  onCobaLagi={() => ringkasan.refetch()}
                  onKosongkan={() =>
                    ubah(adaFilter ? { ...FILTER_KOSONG, q: filter.q } : FILTER_KOSONG)
                  }
                />
              </div>
            </section>
          )}

          {(desktop || tampilan === 'peta') && (
            <section
              aria-label="Peta"
              className="relative h-[calc(100dvh-190px)] min-h-[380px] lg:h-auto lg:min-h-0 lg:flex-1"
            >
              <PetaHasil
                hasil={hasil}
                kecamatanId={filter.kecamatan}
                totalKecamatan={totalKecamatan}
                statistik={statistikKecamatan}
                onPilihKecamatan={pilihKecamatan}
                sorotId={sorotId}
                fokus={fokusPeta}
                idFavorit={idFavorit}
                onPilih={sorotDariPeta}
                posisiZoom={desktop ? 'bottomright' : 'topright'}
              />
              {!desktop && kantorSorot && (
                <div className="absolute inset-x-3 bottom-8 z-10 overflow-hidden rounded-kartu border border-garis shadow-kartu">
                  <BarisHasil
                    kantor={kantorSorot}
                    nomor={hasil.indexOf(kantorSorot) + 1}
                    aspek={filter.aspek}
                    tersorot
                    dariPencarian={dariPencarian}
                  />
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default Pencarian;

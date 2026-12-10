import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import HalamanAdmin from '@admin/components/HalamanAdmin';
import KeadaanMuat from '@components/KeadaanMuat';
import Modal from '@components/Modal';
import { BATAS_MINIMAL_ULASAN } from '@data/batas';
import { cariKecamatan, cariKecamatanKode } from '@data/kecamatan';
import { FILTER_BAWAAN } from '@data/periode';
import { alamatJelajah } from '@helpers/tautanAdmin';
import { ASPEK_BAWAAN, bacaParamWilayah, urutkanBarisHeatmap } from '@helpers/wilayahAdmin';
import { useKantorAdmin, useStatusRingkasan, useWilayahAdmin } from '@hooks/data/admin/analitik';
import { useFilterUrl } from '@hooks/useFilterUrl';
import { useSesiAdminStore } from '@stores/sesiAdmin';
import BandingKecamatan from './components/BandingKecamatan';
import HeatmapWilayah from './components/HeatmapWilayah';
import KartuPeta from './components/KartuPeta';
import PanelKecamatan from './components/PanelKecamatan';

// Nilai bawaan tidak ditulis ke URL
const BAWAAN = {
  ...FILTER_BAWAAN,
  ukuran: 'aspek',
  aspek: ASPEK_BAWAAN,
  isi: 'skor',
  arah: 'naik',
  pin: '0',
};

// Tanpa ?kecamatan= panel membuka kecamatan dengan ulasan terbanyak (data cukup); tidak ditulis ke URL
const kecamatanAwal = (daftar) =>
  [...daftar]
    .filter((k) => k.jumlah_ulasan >= BATAS_MINIMAL_ULASAN)
    .sort((a, b) => b.jumlah_ulasan - a.jumlah_ulasan || a.kecamatan_id - b.kecamatan_id)[0]
    ?.kecamatan_id ?? null;

// Peta Wilayah admin (A3; fitur_admin_peta_wilayah.md): peta + panel, heatmap, bandingkan.
// Semua pilihan di URL: ukuran, aspek, kecamatan, isi, urut, arah, banding, pin (+ periode, sumber).
const PetaWilayahAdmin = () => {
  const [cari, setCari] = useSearchParams();
  const navigate = useNavigate();
  const peran = useSesiAdminStore((s) => s.admin?.peran);
  const [ekspor, setEkspor] = useState(null);
  const p = bacaParamWilayah(cari);
  const { periode, sumber } = useFilterUrl();
  const filter = { periode, sumber };
  const wilayah = useWilayahAdmin(filter);
  const kantor = useKantorAdmin({ ...filter, aspek: p.aspek });
  const status = useStatusRingkasan();

  const ubah = (perubahan) =>
    setCari(
      (lama) => {
        const baru = new URLSearchParams(lama);
        Object.entries(perubahan).forEach(([kunci, nilai]) => {
          const teks = Array.isArray(nilai) ? nilai.join(',') : nilai;
          if (
            teks === null ||
            teks === undefined ||
            teks === '' ||
            String(teks) === BAWAAN[kunci]
          ) {
            baru.delete(kunci);
          } else baru.set(kunci, String(teks));
        });
        return baru;
      },
      { replace: true },
    );

  const daftar = wilayah.data?.kecamatan ?? [];
  const idTerpilih = p.kecamatan ?? kecamatanAwal(daftar);
  const pilihKecamatan = (id, aspek) =>
    ubah(aspek ? { kecamatan: id, aspek, ukuran: 'aspek' } : { kecamatan: id });
  const urutBaru = (kunci) => {
    const sama = (p.urut ?? 'nama') === kunci;
    const bawaanArah = kunci === 'nama' || p.isi === 'skor' ? 'naik' : 'turun';
    ubah({
      urut: kunci === 'nama' ? null : kunci,
      arah: sama ? (p.arah === 'naik' ? 'turun' : 'naik') : bawaanArah,
    });
  };

  return (
    <HalamanAdmin
      eyebrow="Analisis"
      judul="Peta Wilayah"
      filter
      diperbaruiPada={status.data?.data_diperbarui_pada ?? null}
      onEkspor={() => setEkspor('Kota Semarang')}
    >
      <div className="flex w-full max-w-[1240px] flex-col gap-5">
        {wilayah.isError && <KeadaanMuat jenis="galat" onCobaLagi={() => wilayah.refetch()} />}
        {wilayah.isPending && <KeadaanMuat jenis="memuat" />}
        {wilayah.data && (
          <>
            <div className="flex flex-wrap items-stretch gap-5">
              <KartuPeta
                kecamatan={daftar}
                kantor={kantor.data?.daftar ?? []}
                ukuran={p.ukuran}
                aspek={p.aspek}
                terpilihKode={cariKecamatan(idTerpilih)?.kode ?? null}
                pin={p.pin}
                bolehKantorPos={peran === 'admin' || peran === 'superuser'}
                onUkuran={(ukuran) => ubah({ ukuran })}
                onAspek={(aspek) => ubah({ aspek })}
                onPilihKode={(kode) => pilihKecamatan(cariKecamatanKode(kode)?.id ?? null)}
                onPin={(nyala) => ubah({ pin: nyala ? '1' : null })}
                onKeKantorPos={() =>
                  navigate('/dashboard-admin/data-kantor-pos?filter=tanpa_kecamatan')
                }
              />
              {idTerpilih && (
                <PanelKecamatan
                  id={idTerpilih}
                  filter={filter}
                  aspek={p.aspek}
                  banding={p.banding}
                  onLihatUlasan={() =>
                    navigate(
                      alamatJelajah(filter, {
                        kecamatan: idTerpilih,
                        aspek: p.aspek,
                        sentimen: 'negative',
                      }),
                    )
                  }
                  onEkspor={() => setEkspor(`Kec. ${cariKecamatan(idTerpilih)?.nama ?? ''}`)}
                  onBandingkan={() => ubah({ banding: [...p.banding, idTerpilih] })}
                />
              )}
            </div>
            <HeatmapWilayah
              baris={urutkanBarisHeatmap(
                daftar.map((k) => ({ id: k.kecamatan_id, nama: k.nama, aspek: k.aspek })),
                p,
              )}
              isi={p.isi}
              urut={p.urut}
              arah={p.arah}
              terpilih={idTerpilih}
              aspek={p.aspek}
              onIsi={(isi) => ubah({ isi })}
              onUrut={urutBaru}
              onPilihBaris={(id) => pilihKecamatan(id)}
              onPilihSel={({ id, aspek }) => pilihKecamatan(id, aspek)}
            />
            <BandingKecamatan
              kecamatan={daftar}
              kota={wilayah.data.kota}
              banding={p.banding}
              onUbah={(banding) => ubah({ banding })}
            />
          </>
        )}
      </div>

      {/* SEMENTARA: isi dialog Ekspor dibuat di langkah 6.16 */}
      <Modal terbuka={ekspor !== null} onTutup={() => setEkspor(null)} judul="Ekspor laporan">
        <p className="text-14 text-teks-2">Ekspor {ekspor} dibuat di langkah 6.16.</p>
      </Modal>
    </HalamanAdmin>
  );
};

export default PetaWilayahAdmin;

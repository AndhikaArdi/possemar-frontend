import ChipPilihan from '@components/ChipPilihan';
import KolomPilihan from '@components/KolomPilihan';
import { ASPEK } from '@data/aspek';
import { TEKS_DATA_KURANG, adaData } from '@helpers/angkaAdmin';
import { angka } from '@helpers/format';
import { WARNA_BANDING, WARNA_DATA } from '@helpers/warnaData';
import { MAKS_BANDING } from '@helpers/wilayahAdmin';

const skorDari = (daftar, aspek) => {
  const s = daftar.find((a) => a.aspek === aspek);
  return s && adaData(s.skor, s.n) ? s.skor : null;
};

// Bandingkan 2–3 kecamatan (fitur_admin_peta_wilayah.md 2.3): batang berdampingan per aspek +
// garis rata-rata kota. Pilihan di URL (?banding=3,7,11). Warna urut tetap + legenda + angka.
const BandingKecamatan = ({ kecamatan, kota, banding, onUbah }) => {
  const dipilih = banding.map((id) => kecamatan.find((k) => k.kecamatan_id === id)).filter(Boolean);
  const sisa = kecamatan.filter((k) => !banding.includes(k.kecamatan_id));
  const penuh = banding.length >= MAKS_BANDING;

  return (
    <section
      aria-labelledby="judul-banding"
      className="flex flex-col gap-4 rounded-kotak border border-garis bg-putih p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="judul-banding" className="text-17 font-extrabold">
          Bandingkan kecamatan
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {dipilih.map((k, i) => (
            <ChipPilihan
              key={k.kecamatan_id}
              onHapus={() => onUbah(banding.filter((id) => id !== k.kecamatan_id))}
              labelHapus={`Hapus Kec. ${k.nama} dari perbandingan`}
            >
              <span
                aria-hidden="true"
                className="mr-1.5 inline-block size-3 rounded-[3px]"
                style={{ backgroundColor: WARNA_BANDING[i] }}
              />
              {k.nama}
            </ChipPilihan>
          ))}
          <KolomPilihan
            label="Tambah kecamatan untuk dibandingkan"
            labelTersembunyi
            value=""
            disabled={penuh}
            onChange={(e) => e.target.value && onUbah([...banding, Number(e.target.value)])}
          >
            <option value="">
              {penuh ? `Maks. ${MAKS_BANDING} kecamatan` : '+ Tambah kecamatan'}
            </option>
            {sisa.map((k) => (
              <option key={k.kecamatan_id} value={k.kecamatan_id}>
                {k.nama}
              </option>
            ))}
          </KolomPilihan>
          <span className="flex items-center gap-1.5 text-13">
            <span
              aria-hidden="true"
              className="h-3.5 w-0.5"
              style={{ backgroundColor: WARNA_DATA.negatif }}
            />
            Rata-rata kota
          </span>
        </div>
      </div>

      {dipilih.length < 2 ? (
        <p className="text-14 text-teks-2">
          Pilih 2–{MAKS_BANDING} kecamatan (dari daftar di atas atau tombol "Bandingkan" di panel
          kecamatan) untuk melihat skor 10 aspek berdampingan.
        </p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-x-7 gap-y-3.5">
          {ASPEK.map((a) => {
            const skorKota = skorDari(kota.aspek, a.kode);
            return (
              <div key={a.kode} className="flex flex-col gap-1">
                <h3 className="text-13 font-bold">{a.labelPendek}</h3>
                {dipilih.map((k, i) => {
                  const skor = skorDari(k.aspek, a.kode);
                  return (
                    <div
                      key={k.kecamatan_id}
                      className="grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-2"
                    >
                      <span
                        aria-hidden="true"
                        className={`relative h-[9px] rounded-[3px] ${skor === null ? 'latar-data-kurang' : 'bg-garis-pemisah'}`}
                      >
                        {skor !== null && (
                          <span
                            className="absolute inset-y-0 left-0 rounded-[3px]"
                            style={{ width: `${skor}%`, backgroundColor: WARNA_BANDING[i] }}
                          />
                        )}
                        {skorKota !== null && (
                          <span
                            className="absolute -inset-y-0.5 w-0.5"
                            style={{
                              left: `calc(${skorKota}% - 1px)`,
                              backgroundColor: WARNA_DATA.negatif,
                            }}
                          />
                        )}
                      </span>
                      <span className="text-right text-12 tabular-nums">
                        <span className="sr-only">{k.nama}: </span>
                        {skor === null ? TEKS_DATA_KURANG : angka(skor)}
                      </span>
                    </div>
                  );
                })}
                <p className="sr-only">
                  Rata-rata kota {skorKota === null ? TEKS_DATA_KURANG : angka(skorKota)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default BandingKecamatan;

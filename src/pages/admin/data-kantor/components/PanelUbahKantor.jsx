import { useRef, useState } from 'react';
import IsianTeks from '@components/IsianTeks';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { formDariJam, jamDariForm, ringkasTeksJam } from '@helpers/kantorTarget';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import { pendekkanPlaceId } from '@helpers/pekerjaan';
import { galatIsianServer } from '@helpers/validasi';
import { useUbahKantor, useUbahTarget } from '@hooks/data/admin/kantorPos';
import { useTinjauLaporanTempat } from '@hooks/data/admin/laporan';
import { useBatasKecamatan } from '@hooks/useBatasKecamatan';
import BagianLokasi from './BagianLokasi';
import FormJam from './FormJam';
import TargetScraping from './TargetScraping';

const BERJALAN =
  'Perbarui Data atau Tambah kantor pos sedang berjalan. Perubahan kecamatan dan target bisa disimpan setelah pekerjaan itu selesai.';
const angka = (teks) => (teks.trim() === '' ? NaN : Number(teks.replace(',', '.')));
const rapi = (teks) => teks.trim() || null;

// Panel "Ubah data" (2): kecamatan (+ saran dari titik), titik lokasi (peta kecil, geser pin,
// atau ketik), jam per hari, telepon, alamat, target scraping. Simpan = A-61 (hanya yang berubah),
// lalu A-64 bila target berubah, lalu tandai laporan data tempat ditinjau bila dibuka dari
// Moderasi (laporanId). 409 PEKERJAAN_BERJALAN (PA-14) ditulis di panel. Titik di luar Kota
// Semarang hanya diberi peringatan.
const PanelUbahKantor = ({ kantor, laporanId, onTutup }) => {
  const ubah = useUbahKantor();
  const ubahTarget = useUbahTarget();
  const tinjau = useTinjauLaporanTempat();
  const batas = useBatasKecamatan();
  const [kec, setKec] = useState(kantor.kecamatan_id);
  const [lat, setLat] = useState(String(kantor.lat ?? ''));
  const [lng, setLng] = useState(String(kantor.lng ?? ''));
  const [jam, setJam] = useState(() => formDariJam(kantor.jam_operasional));
  const [jamDiubah, setJamDiubah] = useState(false);
  const [telepon, setTelepon] = useState(kantor.telepon ?? '');
  const [alamat, setAlamat] = useState(kantor.alamat ?? '');
  const [aktif, setAktif] = useState(kantor.target?.aktif ?? false);
  const [catatan, setCatatan] = useState(kantor.target?.catatan ?? '');
  const [galat, setGalat] = useState({});
  const [galatUmum, setGalatUmum] = useState(null);
  const [memproses, setMemproses] = useState(false);
  const sedang = useRef(false);

  const latN = angka(lat);
  const lngN = angka(lng);

  const simpan = async () => {
    if (sedang.current) return;
    const salah = {};
    if (!Number.isFinite(latN) || latN < -90 || latN > 90) salah.lat = 'Isi lintang yang benar.';
    if (!Number.isFinite(lngN) || lngN < -180 || lngN > 180) salah.lng = 'Isi bujur yang benar.';
    if (telepon.trim().length > 30) salah.telepon = 'Maksimal 30 karakter.';
    if (alamat.trim().length > 300) salah.alamat = 'Maksimal 300 karakter.';
    if (catatan.trim().length > 200) salah.catatan = 'Maksimal 200 karakter.';
    const hasilJam = jamDiubah ? jamDariForm(jam) : { jam: null, galat: {} };
    setGalat({ ...salah, jam: hasilJam.galat });
    setGalatUmum(null);
    if (Object.keys(salah).length || Object.keys(hasilJam.galat).length) return;

    const badan = {};
    if (kec !== kantor.kecamatan_id) badan.kecamatan_id = kec;
    if (latN !== kantor.lat || lngN !== kantor.lng) Object.assign(badan, { lat: latN, lng: lngN });
    if (jamDiubah) badan.jam_operasional = hasilJam.jam;
    if (rapi(telepon) !== kantor.telepon) badan.telepon = rapi(telepon);
    if (rapi(alamat) !== kantor.alamat) badan.alamat = rapi(alamat);
    const target = {};
    if (kantor.target && aktif !== kantor.target.aktif) target.aktif = aktif;
    if (kantor.target && rapi(catatan) !== kantor.target.catatan) target.catatan = rapi(catatan);
    if (!Object.keys(badan).length && !Object.keys(target).length) {
      setGalatUmum('Tidak ada perubahan untuk disimpan.');
      return;
    }

    sedang.current = true;
    setMemproses(true);
    let dataTersimpan = false;
    try {
      if (Object.keys(badan).length) {
        await ubah.mutateAsync({ id: kantor.id, ...badan });
        dataTersimpan = true;
      }
      if (Object.keys(target).length)
        await ubahTarget.mutateAsync({ kantorId: kantor.id, ...target });
      if (laporanId !== null) await tinjau.mutateAsync(laporanId);
      beritahu.berhasil(
        laporanId !== null
          ? 'Data kantor pos disimpan. Laporan ditandai sudah ditinjau.'
          : 'Data kantor pos disimpan.',
      );
      onTutup();
    } catch (g) {
      if (g?.kode === 'VALIDASI_GAGAL') {
        const s = galatIsianServer(g);
        setGalat({
          kecamatan: s.kecamatan_id,
          lat: s.lat,
          lng: s.lng,
          telepon: s.telepon,
          alamat: s.alamat,
          catatan: s.catatan,
        });
      } else if (g?.kode === 'PEKERJAAN_BERJALAN') {
        setGalatUmum(
          dataTersimpan
            ? `Data lain sudah tersimpan, tetapi target belum diubah. ${BERJALAN}`
            : BERJALAN,
        );
      } else {
        setGalatUmum(pesanGalat(g));
      }
    } finally {
      sedang.current = false;
      setMemproses(false);
    }
  };

  return (
    <Modal terbuka onTutup={onTutup} judul={kantor.nama} tampilan="panel" tutupSaatKlikLuar={false}>
      <p className="-mt-3 text-12 text-teks-2">
        Ubah data
        {kantor.target && (
          <span className="font-mono"> · Place ID {pendekkanPlaceId(kantor.target.place_id)}</span>
        )}
      </p>
      <BagianLokasi
        kec={kec}
        lat={lat}
        lng={lng}
        batas={batas.data}
        galat={galat}
        onKec={setKec}
        onLat={setLat}
        onLng={setLng}
      />
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-13 font-bold">Jam operasional</legend>
        {kantor.jam_operasional_teks && (
          <p className="rounded-isian bg-gading px-3 py-2 text-12 text-teks-isi">
            Teks asli Google: “{ringkasTeksJam(kantor.jam_operasional_teks)}”
          </p>
        )}
        {!kantor.jam_terbaca && (
          <p className="text-12 font-semibold text-peringatan-teks-2">
            Jam belum terbaca dari teks Google; isi semua hari dari teks asli di atas.
          </p>
        )}
        <FormJam
          form={jam}
          galat={galat.jam}
          onUbah={(kunci, hari) => {
            setJam((lama) => ({ ...lama, [kunci]: hari }));
            setJamDiubah(true);
          }}
        />
      </fieldset>
      <IsianTeks
        label="Telepon"
        value={telepon}
        onChange={(e) => setTelepon(e.target.value)}
        galat={galat.telepon}
      />
      <IsianTeks
        multiBaris
        rows={2}
        label="Alamat"
        value={alamat}
        onChange={(e) => setAlamat(e.target.value)}
        galat={galat.alamat}
      />
      <TargetScraping
        kantor={kantor}
        aktif={aktif}
        catatan={catatan}
        onAktif={setAktif}
        onCatatan={setCatatan}
        galat={galat.catatan}
      />
      <p className="text-12 text-teks-2">
        Perubahan dicatat di Log Aktivitas (nilai lama → baru). Bila kecamatan berubah, statistik
        wilayah dihitung ulang.
        {laporanId !== null &&
          ' Laporan data tempat yang membuka panel ini ditandai sudah ditinjau setelah disimpan.'}
      </p>
      {galatUmum && (
        <p role="alert" className="text-14 font-semibold text-bahaya">
          {galatUmum}
        </p>
      )}
      <div className="sticky -bottom-[22px] -mx-[22px] mt-auto flex justify-end gap-2.5 border-t border-garis bg-putih px-[22px] py-3">
        <Tombol varian="sekunder" onClick={onTutup} disabled={memproses}>
          Batal
        </Tombol>
        <Tombol onClick={simpan} memproses={memproses}>
          Simpan perubahan
        </Tombol>
      </div>
    </Modal>
  );
};

export default PanelUbahKantor;

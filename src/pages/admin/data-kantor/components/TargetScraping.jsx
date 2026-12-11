import IsianTeks from '@components/IsianTeks';

// Bagian "Target scraping" di panel Ubah data: sakelar aktif + catatan (A-64). Kantor pos tanpa
// baris target hanya diberi keterangan; kantor pos disembunyikan tidak bisa diaktifkan.
const TargetScraping = ({ kantor, aktif, catatan, onAktif, onCatatan, galat }) => (
  <fieldset className="flex flex-col gap-2 rounded-isian border border-garis bg-gading p-3">
    <legend className="px-1 text-13 font-bold">Target scraping</legend>
    {kantor.target ? (
      <>
        <label className="flex items-center gap-2 text-14">
          <input
            type="checkbox"
            checked={aktif}
            disabled={Boolean(kantor.disembunyikan) && !kantor.target.aktif}
            onChange={(e) => onAktif(e.target.checked)}
            className="size-4 accent-sogan"
          />
          Aktif (ikut Perbarui Data)
        </label>
        {kantor.disembunyikan && (
          <p className="text-12 text-teks-2">
            Kantor pos disembunyikan; munculkan dulu sebelum mengaktifkan target.
          </p>
        )}
        <IsianTeks
          label="Catatan"
          placeholder="mis. Place ID ditolak actor"
          value={catatan}
          onChange={(e) => onCatatan(e.target.value)}
          galat={galat}
        />
      </>
    ) : (
      <p className="text-13 text-teks-2">Kantor pos ini belum masuk daftar target Perbarui Data.</p>
    )}
  </fieldset>
);

export default TargetScraping;

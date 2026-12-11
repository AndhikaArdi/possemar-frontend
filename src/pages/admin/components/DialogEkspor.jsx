import { useRef, useState } from 'react';
import KolomPilihan from '@components/KolomPilihan';
import Modal from '@components/Modal';
import Tombol from '@components/Tombol';
import { BAGIAN_PDF, CONTOH_BAWAAN, CONTOH_MAKS, LABEL_WILAYAH_PDF } from '@data/ekspor';
import { PERIODE, SUMBER } from '@data/periode';
import { alamatCetak, paramEkspor, periksaFormEkspor, urlTabBaru } from '@helpers/ekspor';
import { beritahu, pesanGalat } from '@helpers/notifikasi';
import { useKantorAdmin } from '@hooks/data/admin/analitik';
import { useUnduhEkspor } from '@hooks/useUnduhEkspor';
import PilihCakupanEkspor from './PilihCakupanEkspor';

const CENTANG = 'size-4 shrink-0 accent-sogan';
const GALAT = 'text-13 font-semibold text-bahaya';
const PILIH_CONTOH = Array.from({ length: CONTOH_MAKS }, (_, i) => ({
  nilai: String(i + 1),
  label: String(i + 1),
}));

const formAwal = (awal, filter) => ({
  cakupan: awal.cakupan,
  kecamatan: awal.cakupan === 'kecamatan' ? awal.id : '',
  beberapa: [],
  kantor: awal.cakupan === 'kantor_pos' ? awal.id : '',
  aspek: awal.cakupan === 'aspek' ? awal.id : '',
  periode: filter.periode,
  sumber: filter.sumber,
  pdf: true,
  excel: true,
  bagian: new Set(BAGIAN_PDF.map((b) => b.kunci)),
  contoh: CONTOH_BAWAAN,
});

// Dialog Ekspor (A10; fitur_admin_ekspor.md 2; artboard "Ekspor Laporan"). awal = {cakupan, id}
// dari halaman pemanggil; filter = {periode, sumber} halaman. PDF dibuka di tab baru (halaman
// cetak) lebih dulu, selagi klik masih dihitung sebagai tindakan user; Excel lalu diunduh (A-29).
const DialogEkspor = ({ awal, filter, namaKantor = null, onTutup }) => {
  const [form, setForm] = useState(() => formAwal(awal, filter));
  const [galat, setGalat] = useState({});
  const [galatUmum, setGalatUmum] = useState(null);
  const [tautanCetak, setTautanCetak] = useState(null);
  const sedang = useRef(false);
  const excel = useUnduhEkspor();
  const kantor = useKantorAdmin({ urut: 'nama' }, { enabled: form.cakupan === 'kantor_pos' });

  const ubah = (perubahan) => setForm((f) => ({ ...f, ...perubahan }));
  const ganti = (kunci, kumpulan, nilai) => {
    const baru = new Set(kumpulan);
    if (baru.has(nilai)) baru.delete(nilai);
    else baru.add(nilai);
    ubah({ [kunci]: kunci === 'beberapa' ? [...baru] : baru });
  };
  const pilihKantor = [
    { nilai: '', label: kantor.isPending ? 'Memuat kantor pos…' : 'Pilih kantor pos' },
    ...(kantor.data?.daftar ?? []).map((k) => ({ nilai: String(k.id), label: k.nama })),
  ];
  const namaKantorPilihan =
    kantor.data?.daftar.find((k) => String(k.id) === String(form.kantor))?.nama ?? namaKantor;

  const kirim = async (e) => {
    e.preventDefault();
    const g = periksaFormEkspor(form);
    setGalat(g);
    setGalatUmum(null);
    if (Object.keys(g).length > 0 || sedang.current) return;
    sedang.current = true;
    const params = paramEkspor(form);
    try {
      let tabTerbuka = true;
      if (form.pdf) {
        const alamat = alamatCetak(params, form.bagian, form.contoh);
        tabTerbuka = Boolean(window.open(urlTabBaru(alamat), '_blank'));
        if (!tabTerbuka) setTautanCetak(urlTabBaru(alamat));
      }
      const nama = form.excel ? await excel.unduh(params, { namaKantor: namaKantorPilihan }) : null;
      if (nama) beritahu.berhasil(`Excel diunduh: ${nama}`);
      if (form.pdf && tabTerbuka) beritahu.info('Pratinjau PDF dibuka di tab baru.');
      if (tabTerbuka) onTutup();
    } catch (g2) {
      setGalatUmum(pesanGalat(g2));
    } finally {
      sedang.current = false;
    }
  };

  const wilayah = LABEL_WILAYAH_PDF[form.cakupan === 'beberapa' ? 'kecamatan' : form.cakupan];
  return (
    <Modal terbuka onTutup={onTutup} judul="Ekspor laporan" tutupSaatKlikLuar={false}>
      <form noValidate onSubmit={kirim} className="flex flex-col gap-4">
        <p className="-mt-2 text-14 text-teks-2">Angka sama dengan yang tampil di dashboard.</p>
        <PilihCakupanEkspor
          form={form}
          galat={galat}
          pilihKantor={pilihKantor}
          onUbah={ubah}
          onGanti={ganti}
        />
        <div className="grid grid-cols-2 gap-3">
          <KolomPilihan
            label="Periode"
            pilihan={PERIODE}
            value={form.periode}
            onChange={(e) => ubah({ periode: e.target.value })}
          />
          <KolomPilihan
            label="Sumber"
            pilihan={SUMBER}
            value={form.sumber}
            onChange={(e) => ubah({ sumber: e.target.value })}
          />
        </div>
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-1 text-13 font-bold">Format</legend>
          {[
            ['pdf', 'PDF ringkasan', 'Untuk rapat: grafik, tabel, contoh ulasan, catatan metode'],
            [
              'excel',
              'Excel data (.xlsx)',
              'Hitungan mentah per aspek, kecamatan, kantor pos, bulan, dan daftar ulasan',
            ],
          ].map(([kunci, judul, ket]) => (
            <label
              key={kunci}
              className={`flex gap-3 rounded-kotak border-2 px-4 py-3 ${form[kunci] ? 'border-gelap' : 'border-garis'}`}
            >
              <input
                type="checkbox"
                className={`${CENTANG} mt-1`}
                checked={form[kunci]}
                onChange={(e) => ubah({ [kunci]: e.target.checked })}
              />
              <span>
                <strong className="text-15">{judul}</strong>
                <span className="block text-13 text-teks-2">{ket}</span>
              </span>
            </label>
          ))}
          {galat.format && <p className={GALAT}>{galat.format}</p>}
        </fieldset>
        {form.pdf && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-13 font-bold">Isi PDF</legend>
            {BAGIAN_PDF.map((b) => (
              <div key={b.kunci} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <label className="flex items-center gap-2.5 text-14">
                  <input
                    type="checkbox"
                    className={CENTANG}
                    checked={form.bagian.has(b.kunci)}
                    onChange={() => ganti('bagian', form.bagian, b.kunci)}
                  />
                  {b.kunci === 'wilayah' ? wilayah : b.label}
                </label>
                {b.kunci === 'contoh' && form.bagian.has('contoh') && (
                  <KolomPilihan
                    label="Jumlah per aspek"
                    gayaLabel="samping"
                    pilihan={PILIH_CONTOH}
                    value={String(form.contoh)}
                    onChange={(e) => ubah({ contoh: Number(e.target.value) })}
                  />
                )}
              </div>
            ))}
            {galat.bagian && <p className={GALAT}>{galat.bagian}</p>}
          </fieldset>
        )}
        <p className="text-13 text-teks-2">
          Nama penulis ulasan dan email user tidak dicantumkan di berkas ekspor.
        </p>
        {tautanCetak && (
          <p role="alert" className="text-14">
            Browser menahan tab baru.{' '}
            <a href={tautanCetak} target="_blank" rel="noreferrer" className="font-bold">
              Buka pratinjau PDF
            </a>
          </p>
        )}
        {galatUmum && (
          <p role="alert" className={GALAT}>
            {galatUmum}
          </p>
        )}
        <div className="flex justify-end gap-2.5">
          <Tombol varian="sekunder" onClick={onTutup}>
            Batal
          </Tombol>
          <Tombol type="submit" memproses={excel.memproses}>
            Buat laporan
          </Tombol>
        </div>
      </form>
    </Modal>
  );
};

export default DialogEkspor;

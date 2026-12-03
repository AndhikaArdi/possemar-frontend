import { useState } from 'react';
import Modal from '@components/Modal';
import { PERIODE, SUMBER } from '@data/periode';
import { useStatusRingkasan } from '@hooks/data/admin/analitik';
import { useFilterUrl } from '@hooks/useFilterUrl';
import HalamanAdmin from '@admin/components/HalamanAdmin';

const Ringkasan = () => {
  const { periode, sumber } = useFilterUrl();
  const [ekspor, setEkspor] = useState(false);
  const status = useStatusRingkasan();
  const labelPeriode = PERIODE.find((p) => p.nilai === periode).label;
  const labelSumber = SUMBER.find((s) => s.nilai === sumber).label;

  return (
    <HalamanAdmin
      eyebrow="Dashboard Admin · Kota Semarang"
      judul="Ringkasan"
      filter
      diperbaruiPada={status.data?.data_diperbarui_pada ?? null}
      onEkspor={() => setEkspor(true)}
    >
      <section className="rounded-kotak border border-garis bg-putih p-5">
        <h2 className="text-17 font-extrabold">Isi Ringkasan belum dibangun</h2>
        <p className="mt-1 text-14 text-teks-2">
          Filter aktif: <strong className="text-teks">{labelPeriode}</strong> · sumber{' '}
          <strong className="text-teks">{labelSumber}</strong>
        </p>
      </section>
      <Modal terbuka={ekspor} onTutup={() => setEkspor(false)} judul="Ekspor laporan">
        <p className="text-14 text-teks-2">Dialog Ekspor belum dibangun.</p>
      </Modal>
    </HalamanAdmin>
  );
};

export default Ringkasan;

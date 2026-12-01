import { useState } from 'react';
import { buatNotifikasiContoh } from '@apis/mock/dataContoh';

export const useNotifikasiTerbaru = (aktif) => {
  const [daftar, setDaftar] = useState(() => (import.meta.env.DEV ? buatNotifikasiContoh() : []));
  const tampil = aktif ? daftar.slice(0, 5) : [];
  const tandai = (id) => {
    const sekarang = new Date().toISOString();
    setDaftar((d) =>
      d.map((n) =>
        id === undefined || n.id === id ? { ...n, dibaca_pada: n.dibaca_pada ?? sekarang } : n,
      ),
    );
  };
  return {
    notifikasi: tampil,
    jumlahBelumDibaca: tampil.filter((n) => !n.dibaca_pada).length,
    tandaiDibaca: (id) => tandai(id),
    tandaiSemuaDibaca: () => tandai(undefined),
  };
};

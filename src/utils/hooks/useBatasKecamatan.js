import { useEffect, useState } from 'react';

const ALAMAT = `${import.meta.env.BASE_URL}data/kecamatan-semarang.geojson`;
let janji = null;

const muat = () => {
  janji ??= fetch(ALAMAT)
    .then((r) => {
      if (!r.ok) throw new Error(`GeoJSON ${r.status}`);
      return r.json();
    })
    .catch((galat) => {
      janji = null;
      throw galat;
    });
  return janji;
};

export const lupakanBatasKecamatan = () => {
  janji = null;
};

export const useBatasKecamatan = (aktif = true) => {
  const [keadaan, setKeadaan] = useState({ status: 'memuat', data: null, percobaan: 0 });

  useEffect(() => {
    if (!aktif) return undefined;
    let batal = false;
    muat().then(
      (data) => !batal && setKeadaan((k) => ({ ...k, status: 'siap', data })),
      () => !batal && setKeadaan((k) => ({ ...k, status: 'galat' })),
    );
    return () => {
      batal = true;
    };
  }, [aktif, keadaan.percobaan]);

  return {
    status: keadaan.status,
    data: keadaan.data,
    cobaLagi: () =>
      setKeadaan((k) => ({ status: 'memuat', data: null, percobaan: k.percobaan + 1 })),
  };
};

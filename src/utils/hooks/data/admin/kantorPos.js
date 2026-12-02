import { useQuery } from '@tanstack/react-query';
import * as api from '@apis/admin/kantorPos';
import { kunciQuery } from '@apis/kunciQuery';
import { ambilData, ambilDaftar, useMutasi, useMutasiIdempoten } from '../bantu';

const k = kunciQuery.admin;

// Data kantor pos tampil di halaman admin (analisis kantor) dan publik
const SEGARKAN_KANTOR = [
  ['admin', 'data-kantor-pos'],
  ['admin', 'kantor-pos'],
  kunciQuery.publik.semua,
];

// Semua baris dalam satu respons → {daftar, meta}
export const useDataKantor = (params, opsi) =>
  useQuery({
    queryKey: k.dataKantor(params),
    queryFn: ({ signal }) => api.dataKantor(params, { signal }),
    select: ambilDaftar,
    ...opsi,
  });

// variabel: {id, kecamatan_id?, lat?, lng?, jam_operasional?, telepon?, alamat?}
export const useUbahKantor = () =>
  useMutasi(({ id, ...badan }) => api.ubahKantor(id, badan), SEGARKAN_KANTOR);

// variabel: {id, alasan, keterangan?}
export const useSembunyikanKantor = () =>
  useMutasi(({ id, ...badan }) => api.sembunyikanKantor(id, badan), SEGARKAN_KANTOR);

// variabel: id
export const useMunculkanKantor = () => useMutasi((id) => api.munculkanKantor(id), SEGARKAN_KANTOR);

// variabel: {kantorId, aktif?, catatan?}
export const useUbahTarget = () =>
  useMutasi(
    ({ kantorId, ...badan }) => api.ubahTarget(kantorId, badan),
    [['admin', 'data-kantor-pos']],
  );

// variabel: {place_id} atau {tautan}. Bertanda IK; hasilnya pekerjaan `tambah_kantor`.
export const useTambahKantor = () =>
  useMutasiIdempoten(
    (badan, kunci) => api.tambahKantor(badan, kunci),
    [k.pekerjaan.semua, k.statusRingkasan()],
  );

// Dibuka setelah pekerjaan tambah kantor selesai (409 KEADAAN_BERUBAH bila belum)
export const usePratinjauTambah = (pekerjaanId, opsi) =>
  useQuery({
    queryKey: k.pratinjauTambah(pekerjaanId),
    queryFn: ({ signal }) => api.pratinjauTambah(pekerjaanId, { signal }),
    select: ambilData,
    enabled: pekerjaanId !== undefined && pekerjaanId !== null,
    ...opsi,
  });

// variabel: {pekerjaanId, kecamatan_id}
export const useSimpanTambah = () =>
  useMutasi(
    ({ pekerjaanId, ...badan }) => api.simpanTambah(pekerjaanId, badan),
    [...SEGARKAN_KANTOR, k.pekerjaan.semua],
  );

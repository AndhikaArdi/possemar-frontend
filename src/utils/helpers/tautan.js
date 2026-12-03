export const pathInternal = (path, cadangan = '/') =>
  typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')
    ? path
    : cadangan;

export const tujuanKembali = (nilai, { awalan = '/', tolak = [], cadangan = '/' } = {}) => {
  const path = pathInternal(nilai, null);
  if (!path) return cadangan;
  const tanpaQuery = path.split(/[?#]/)[0];
  const diArea =
    tanpaQuery === awalan || tanpaQuery.startsWith(awalan.endsWith('/') ? awalan : `${awalan}/`);
  const ditolak = tolak.some((t) => tanpaQuery === t || tanpaQuery.startsWith(`${t}/`));
  return diArea && !ditolak ? path : cadangan;
};

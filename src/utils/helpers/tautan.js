export const pathInternal = (path, cadangan = '/') =>
  typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')
    ? path
    : cadangan;

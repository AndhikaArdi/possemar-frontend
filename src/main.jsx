import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
// Huruf self-host lewat @fontsource (TLU 4): tidak memanggil Google Fonts
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/800.css';
import '@fontsource/noto-sans-javanese/500.css';
import '@fontsource/noto-sans-javanese/700.css';
import '@/styles/index.css';
import router from '@routes/index';

const tampilkan = () => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
};

if (import.meta.env.DEV) {
  import('@apis/mock/browser')
    .then(({ mulaiMock }) => mulaiMock())
    .catch((galat) => {
      console.error('[MSW] gagal dinyalakan; halaman tetap dimuat tanpa data tiruan.', galat);
    })
    .finally(tampilkan);
} else {
  tampilkan();
}

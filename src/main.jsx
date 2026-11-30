import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';

import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/playfair-display/700.css';
import '@fontsource/playfair-display/800.css';
import '@fontsource/noto-sans-javanese/500.css';
import '@fontsource/noto-sans-javanese/700.css';
import '@/styles/index.css';
import router from '@routes/index';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);

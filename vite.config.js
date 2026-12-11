import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { msw } from 'msw/vite';

// Ubah jalur relatif menjadi jalur absolut dari folder proyek
const folder = (jalur) => fileURLToPath(new URL(jalur, import.meta.url));

export default defineConfig(({ command, mode }) => ({
  // GitHub Pages menyajikan repo ini di /possemar-frontend/
  base: '/possemar-frontend/',
  plugins: [react(), tailwindcss(), ...(command === 'serve' && mode !== 'test' ? [msw()] : [])],
  resolve: {
    alias: {
      '@routes': folder('./src/routes'),
      '@pages': folder('./src/pages'),
      '@components': folder('./src/pages/components'),
      '@layouts': folder('./src/pages/layouts'),
      '@user': folder('./src/pages/user'),
      '@admin': folder('./src/pages/admin'),
      '@utils': folder('./src/utils'),
      '@apis': folder('./src/utils/apis'),
      '@hooks': folder('./src/utils/hooks'),
      '@stores': folder('./src/utils/stores'),
      '@helpers': folder('./src/utils/helpers'),
      '@data': folder('./src/data'),
      '@': folder('./src'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx}'],
    // Laptop: batas waktu per tes 20 detik (bawaan 5 detik) dan paling banyak 2 berkas tes
    // berjalan bersamaan, agar tes berat tidak berebut CPU lalu kehabisan waktu (keputusan 6.2).
    testTimeout: 20_000,
    hookTimeout: 20_000,
    maxWorkers: 2,
  },
}));

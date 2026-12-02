import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';

const IMPOR_ADMIN = ['@admin', '@admin/*', '**/admin/*'];
const IMPOR_KOMPONEN = [
  '@components',
  '@components/*',
  '@pages',
  '@pages/*',
  '@layouts',
  '@layouts/*',
  '@user',
  '@user/*',
  '@admin',
  '@admin/*',
  '**/pages/**',
];

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Aturan proyek: semua fungsi dan komponen ditulis sebagai arrow function
      'func-style': ['error', 'expression'],
      'prefer-arrow-callback': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: [
      'src/pages/user/**/*.{js,jsx}',
      'src/pages/layouts/**/*.{js,jsx}',
      'src/pages/components/**/*.{js,jsx}',
      'src/routes/ruteUser.jsx',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: IMPOR_ADMIN, message: 'Sisi user tidak boleh mengimpor kode admin (lazy).' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/data/**/*.{js,jsx}', 'src/utils/**/*.{js,jsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: IMPOR_KOMPONEN,
              message: 'data/ dan utils/ tidak boleh mengimpor komponen atau halaman.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['vite.config.js', 'eslint.config.js'],
    languageOptions: { globals: globals.node },
  },
  prettier,
]);

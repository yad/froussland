import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // CRA écrivait dans /build : on garde ce dossier pour ne pas casser le déploiement.
    outDir: 'build',
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    css: false,
    // Les outils (tools/) ont leurs propres tests, lancés avec node:test.
    exclude: ['**/node_modules/**', 'build/**', 'tools/**'],
  },
});

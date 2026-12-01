
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(() => ({
  // GitHub Pages repository path
  base: '/DiaCare/',

  plugins: [
    react(),
    tailwindcss(),

    // Copy src/assets into dist/src/assets
    {
      name: 'copy-unbundled-src-assets',
      apply: 'build',

      closeBundle() {
        const distDir = path.resolve(__dirname, 'dist');
        const srcAssets = path.resolve(__dirname, 'src/assets');
        const distAssets = path.resolve(distDir, 'src/assets');

        if (fs.existsSync(srcAssets)) {
          fs.mkdirSync(distAssets, { recursive: true });

          fs.cpSync(srcAssets, distAssets, {
            recursive: true,
            force: true,
          });

          console.log('Successfully copied src/assets to dist/src/assets');
        }
      },
    },
  ],

  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },

  server: {
    // Keep AI Studio HMR behavior unchanged
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
}));

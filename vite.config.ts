import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'copy-catalog-assets',
      apply: 'build',
      closeBundle() {
        const source = path.resolve(root, 'assets', 'images');
        const target = path.resolve(root, 'dist', 'assets', 'images');
        if (!fs.existsSync(source)) throw new Error('Diretorio assets/images ausente');
        fs.mkdirSync(target, {recursive:true});
        fs.cpSync(source, target, {recursive:true, force:true});
        const legacy = path.resolve(root, 'dist', 'src', 'assets', 'images');
        fs.mkdirSync(legacy, {recursive:true});
        fs.cpSync(source, legacy, {recursive:true, force:true});
      },
    },
  ],
  resolve: {alias:{'@':root}},
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});

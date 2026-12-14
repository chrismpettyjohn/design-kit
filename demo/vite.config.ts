import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {drafts, targets} from '../scripts/css';

export default defineConfig({
  root: new URL('.', import.meta.url).pathname,
  base: './',
  plugins: [react()],
  css: {transformer: 'lightningcss', lightningcss: {targets, drafts}},
  server: {host: 'localhost', port: 5180},
  build: {outDir: 'dist', emptyOutDir: true, cssMinify: 'lightningcss'},
});

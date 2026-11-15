// 문서 사이트 (Lumen처럼 #/library 형태의 해시 라우팅). npm run dev
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  root: resolve(__dirname, 'docs'),
  base: './',
  plugins: [react()],
  resolve: {
    alias: [
      { find: /^@ultima\/ds\/styles\.css$/, replacement: resolve(__dirname, 'src/styles/index.css') },
      { find: /^@ultima\/ds$/, replacement: resolve(__dirname, 'src/index.ts') },
      { find: /^@ultima\/ds\/(.*)$/, replacement: resolve(__dirname, 'src/$1') },
    ],
  },
  build: { outDir: resolve(__dirname, 'docs-dist'), emptyOutDir: true },
});

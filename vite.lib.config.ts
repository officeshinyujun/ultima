// 라이브러리 빌드: dist/index.js · primitives.js · components.js + dist/ultima.css
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        primitives: resolve(__dirname, 'src/primitives/index.ts'),
        components: resolve(__dirname, 'src/components/index.ts'),
      },
      formats: ['es'],
      cssFileName: 'ultima',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react'],
    },
  },
});

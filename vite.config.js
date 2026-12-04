import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  assetsInclude: ['**/*.glb'],
  optimizeDeps: {
    entries: ['index.html'],
    include: ['@google/model-viewer', 'meshoptimizer/decoder'],
  },
  test: {
    environment: 'node',
    globals: true,
  },
});

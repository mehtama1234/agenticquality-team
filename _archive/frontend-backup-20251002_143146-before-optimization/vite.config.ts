import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174, // Different port from frontend-main-new to avoid conflicts
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
      '@components': path.resolve(__dirname, './components'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1000
  },
  preview: {
    port: 4173,
    host: true
  }
});

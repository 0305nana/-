import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Fix: Removed manual process.env definition to ensure externally provided environment variables are not overwritten
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    hmr: {
      overlay: false
    }
  }
});

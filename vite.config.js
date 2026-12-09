import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Lets you open the dev server from your phone on the same Wi-Fi.
  server: { host: true },
});

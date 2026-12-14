import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    laravel({
      input: ['src/index.css', 'src/main.tsx'],
      refresh: ['resources/views/**', 'src/**'],
    }),
    react(),
    tailwindcss(),
  ],
  server: {
    host: true,
    watch: {
      ignored: ['**/src/Foto/**', '**/data-template/**', '**/vendor/**', '**/storage/**'],
    },
  },
});

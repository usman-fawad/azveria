import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom'],
          icons: ['lucide-react'],
        },
      },
    },
  },
  server: {
    watch: {
      ignored: [
        /(?:^|[\\/])azveria\.com[\\/](?:products|prodct showcase|magnet heart necklace|tulip bracelet)(?:[\\/]|$)/i,
      ],
    },
  },
});

import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig(({ isSsrBuild }) => ({
  base: '/',
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    rolldownOptions: isSsrBuild
      ? undefined
      : {
          output: {
            codeSplitting: {
              groups: [
                {
                  name: 'vendor-react',
                  test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                },
                {
                  name: 'vendor-router',
                  test: /node_modules[\\/](react-router|react-router-dom)[\\/]/,
                },
                {
                  name: 'vendor-icons',
                  test: /node_modules[\\/]lucide-react[\\/]/,
                },
              ],
            },
          },
        },
  },
  optimizeDeps: {
    exclude: ['@imgly/background-removal'],
  },
}));

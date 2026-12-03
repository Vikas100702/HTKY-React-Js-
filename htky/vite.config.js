import { resolve } from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, resolve(__dirname, '..'), '');

  return {
    envDir: '../',
    plugins: [react()],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
        '@shared': resolve(__dirname, '../shared'),
        'firebase/app': resolve(__dirname, 'node_modules/firebase/app'),
        'firebase/auth': resolve(__dirname, 'node_modules/firebase/auth'),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      proxy: {
        '/api-pre': {
          target: env.VITE_API_PRE_BASE_URL || 'https://aspgenpre.vaaptech.com:9000',
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api-pre/, '/api'),
        },
        '/api': {
          target: env.VITE_API_BASE_URL || 'https://aspgen.vaaptech.com:9000',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
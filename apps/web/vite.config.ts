import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const serverUrl = process.env.LOCALDROP_SERVER_URL ?? 'http://localhost:3000';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/ws': {
        target: serverUrl,
        ws: true,
        changeOrigin: true,
        configure: (proxy) => {
          // O servidor exige que Origin e Host coincidam. Pelo proxy, o Origin do navegador
          // é o endereço do Vite, então reescrevemos para o endereço do servidor.
          proxy.on('proxyReqWs', (proxyReq) => {
            proxyReq.setHeader('origin', serverUrl);
          });
        },
      },
    },
  },
});

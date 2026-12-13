import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 前端開發伺服器跑在 5173，所有 /api 請求轉給後端 8787。
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8787',
    },
  },
});

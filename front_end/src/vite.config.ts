import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'  // 确保这一行存在

export default defineConfig({
  plugins: [vue()],  // 确保这一行存在
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  }
})
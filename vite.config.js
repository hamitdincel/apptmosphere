import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  define: {
    __SITE_URL__: JSON.stringify(process.env.SITE_URL || 'https://apptmosphere.com')
  },
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3001' }
  }
})

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath } from 'node:url'

// Geliştirmede /yonetim adresini panel sayfasına (admin.html) yönlendirir
const adminDevRoute = {
  name: 'yonetim-dev-route',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url === '/yonetim' || req.url.startsWith('/yonetim/') || req.url.startsWith('/yonetim?')) req.url = '/admin.html'
      next()
    })
  }
}

export default defineConfig({
  plugins: [vue(), adminDevRoute],
  define: {
    __SITE_URL__: JSON.stringify(process.env.SITE_URL || 'https://www.apptmosphere.com')
  },
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        admin: fileURLToPath(new URL('./admin.html', import.meta.url))
      }
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001',
      '/uploads': 'http://localhost:3001'
    }
  }
})

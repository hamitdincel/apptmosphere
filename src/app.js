import { createSSRApp, createApp as createClientApp } from 'vue'
import App from './App.vue'
import { createAppRouter } from './router.js'
import { pageSeo, applyHead } from './seo.js'

// hydrate: true → derleme anında üretilmiş HTML'in üzerine bağlanır
export function createApp({ hydrate = true } = {}) {
  const app = hydrate ? createSSRApp(App) : createClientApp(App)
  const router = createAppRouter()
  app.use(router)
  if (!import.meta.env.SSR) {
    router.afterEach(to => applyHead(pageSeo(to.meta.seo, to.meta)))
  }
  return { app, router }
}

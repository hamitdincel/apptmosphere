import { createSSRApp, createApp as createClientApp, readonly } from 'vue'
import App from './App.vue'
import { createAppRouter } from './router.js'
import { pageSeo, applyHead } from './seo.js'
import { CONTENT_KEY } from './content.js'

// hydrate: true → sunucunun ürettiği HTML'in üzerine bağlanır
export function createApp({ hydrate = true, content }) {
  const app = hydrate ? createSSRApp(App) : createClientApp(App)
  app.provide(CONTENT_KEY, readonly(content))
  const router = createAppRouter(content)
  app.use(router)
  if (!import.meta.env.SSR) {
    router.afterEach(to => applyHead(pageSeo(content, to.meta)))
  }
  return { app, router }
}

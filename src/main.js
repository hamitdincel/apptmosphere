import { createApp } from './app.js'
import './style.css'

async function start() {
  const el = document.getElementById('app')
  const state = document.getElementById('__content')
  // Üretimde içerik sayfaya gömülüdür; geliştirmede API'den alınır
  const content = state ? JSON.parse(state.textContent) : await (await fetch('/api/content')).json()
  const { app, router } = createApp({ hydrate: !!state && el.hasChildNodes(), content })
  await router.isReady()
  app.mount(el)
}
start()

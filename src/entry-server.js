import { renderToString } from 'vue/server-renderer'
import { createApp } from './app.js'
import { pageSeo, renderHead, sitemap, robots } from './seo.js'

export async function render(url, content) {
  const { app, router } = createApp({ hydrate: true, content })
  await router.push(url)
  await router.isReady()
  const route = router.currentRoute.value
  const html = await renderToString(app)
  const seo = pageSeo(content, route.meta)
  return { html, head: renderHead(content, seo), status: route.name === 'notfound' ? 404 : 200 }
}

export { sitemap, robots }

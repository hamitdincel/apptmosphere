import { renderToString } from 'vue/server-renderer'
import { createApp } from './app.js'
import { pageSeo, renderHead, sitemapPaths } from './seo.js'
import { site } from './data/site.js'

export async function render(url) {
  const { app, router } = createApp({ hydrate: true })
  await router.push(url)
  await router.isReady()
  const route = router.currentRoute.value
  const html = await renderToString(app)
  const seo = pageSeo(route.meta.seo, route.meta)
  return { html, head: renderHead(seo) }
}

export { sitemapPaths, site }

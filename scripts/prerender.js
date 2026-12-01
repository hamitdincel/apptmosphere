// Derleme sonrası her sayfayı tam HTML olarak üretir (SEO için),
// ardından sitemap.xml ve robots.txt dosyalarını yazar.
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const SSR = path.join(ROOT, 'dist-ssr')

const { render, sitemapPaths, site } = await import(pathToFileURL(path.join(SSR, 'entry-server.js')).href)
const template = await readFile(path.join(DIST, 'index.html'), 'utf8')

async function write(url, file) {
  const { html, head } = await render(url)
  const page = template.replace('<!--app-head-->', head).replace('<!--app-html-->', html)
  const out = path.join(DIST, file)
  await mkdir(path.dirname(out), { recursive: true })
  await writeFile(out, page)
  console.log(`  ${url.padEnd(34)} → dist/${file}`)
}

console.log('Sayfalar üretiliyor:')
for (const p of sitemapPaths) {
  await write(p, p === '/' ? 'index.html' : `${p.slice(1)}.html`)
}
await write('/__bulunamadi__', '404.html')

const today = new Date().toISOString().slice(0, 10)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPaths.map(p => `  <url>
    <loc>${site.url}${p}</loc>
    <lastmod>${today}</lastmod>
  </url>`).join('\n')}
</urlset>
`
await writeFile(path.join(DIST, 'sitemap.xml'), sitemap)

await writeFile(path.join(DIST, 'robots.txt'), `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${site.url}/sitemap.xml
`)

await rm(SSR, { recursive: true, force: true })
console.log('sitemap.xml ve robots.txt yazıldı.')

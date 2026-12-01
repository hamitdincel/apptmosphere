import express from 'express'
import compression from 'compression'
import { readFileSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { randomBytes } from 'node:crypto'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import { db, loadContent, saveContent, contentUpdatedAt, UPLOAD_DIR } from './db.js'
import { login, logout, requireAdmin, changePassword } from './auth.js'
import { SECTIONS, validate } from '../shared/schema.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const PORT = process.env.PORT || 3001
// Üretimde yalnızca yerel arayüz: dışarıdan erişim nginx üzerinden olur
const HOST = process.env.HOST || (process.env.NODE_ENV === 'production' ? '127.0.0.1' : undefined)
const isProd = process.env.NODE_ENV === 'production'

// İçerik bellekte tutulur; panelden kayıt olunca yenilenir ve sayfa önbelleği temizlenir
let content = loadContent()
const pageCache = new Map()
function contentChanged() {
  content = loadContent()
  pageCache.clear()
}

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(compression())
app.use((_req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff')
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.set('X-Frame-Options', 'SAMEORIGIN')
  next()
})

// API ve panel arama sonuçlarında görünmesin
app.use(['/api', '/yonetim'], (_req, res, next) => { res.set('X-Robots-Tag', 'noindex, nofollow'); next() })

// ---------------------------------------------------------------------------
//  Herkese açık API
// ---------------------------------------------------------------------------
const smallJson = express.json({ limit: '20kb' })

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.get('/api/content', (_req, res) => { res.set('Cache-Control', 'no-cache'); res.json(content) })

// İletişim formu: IP başına dakikada 5 mesaj
const hits = new Map()
function rateLimited(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter(t => now - t < 60_000)
  list.push(now)
  hits.set(ip, list)
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => now - t < 60_000)) hits.delete(k)
  return list.length > 5
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

app.post('/api/contact', smallJson, (req, res) => {
  if (rateLimited(req.ip)) return res.status(429).json({ error: 'Çok fazla istek gönderdiniz, bir dakika sonra tekrar deneyin.' })

  const { name, email, budget, message, website } = req.body || {}
  if (website) return res.json({ ok: true }) // bal küpü alanı: botlar doldurur

  const budgets = content.contact.budgets.map(b => b.value)
  const errors = {}
  if (typeof name !== 'string' || name.trim().length < 2) errors.name = 'Adınızı yazın.'
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) errors.email = 'Geçerli bir e-posta adresi yazın.'
  if (budget && !budgets.includes(budget)) errors.budget = 'Geçersiz bütçe seçimi.'
  if (typeof message !== 'string' || message.trim().length < 10) errors.message = 'Projenizi en az birkaç cümleyle anlatın.'
  if (Object.keys(errors).length) return res.status(400).json({ errors })

  try {
    db.prepare('INSERT INTO messages (name, email, budget, message, ip) VALUES (?, ?, ?, ?, ?)').run(
      name.trim().slice(0, 120), email.trim().slice(0, 200), budget || 'belirsiz', message.trim().slice(0, 4000), req.ip
    )
    res.json({ ok: true })
  } catch (err) {
    console.error('Mesaj kaydedilemedi:', err)
    res.status(500).json({ error: 'Mesaj kaydedilemedi, lütfen tekrar deneyin.' })
  }
})

// Yüklenen görseller (adları rastgele, değişmez → uzun önbellek)
app.use('/uploads', express.static(UPLOAD_DIR, {
  index: false,
  redirect: false,
  setHeaders: res => res.set('Cache-Control', 'public, max-age=31536000, immutable')
}))

// ---------------------------------------------------------------------------
//  Yönetim paneli API'si
// ---------------------------------------------------------------------------
const admin = express.Router()
admin.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next() })

admin.post('/login', smallJson, login)
admin.post('/logout', logout)

admin.use(requireAdmin)

admin.get('/me', (req, res) => {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM messages WHERE is_read = 0').get()
  res.json({ username: req.user.username, unread: n })
})

admin.get('/content', (_req, res) => res.json({ content, updatedAt: contentUpdatedAt() }))

admin.put('/content/:key', express.json({ limit: '1mb' }), (req, res) => {
  const section = SECTIONS.find(s => s.key === req.params.key)
  if (!section) return res.status(404).json({ error: 'Bilinmeyen bölüm.' })
  const { value, errors } = validate(section.schema, req.body?.value)

  // Hizmet kartlarının bağlantısı var olan bir hizmet sayfasını göstermeli
  if (section.key === 'cards') {
    const slugs = new Set(content.services.map(s => '/' + s.slug))
    value.forEach((c, i) => { if (c.link && !slugs.has(c.link)) errors.push({ path: `[${i}].link`, message: 'Bu hizmet sayfası yok.' }) })
  }
  if (errors.length) return res.status(400).json({ errors })

  saveContent(section.key, value)
  // Silinen/adı değişen hizmet sayfasına giden kart bağlantılarını temizle
  if (section.key === 'services') {
    const slugs = new Set(value.map(s => '/' + s.slug))
    const cards = content.cards.map(c => (c.link && !slugs.has(c.link) ? { ...c, link: '' } : c))
    if (cards.some((c, i) => c.link !== content.cards[i].link)) saveContent('cards', cards)
  }
  contentChanged()
  res.json({ ok: true, value: content[section.key], content })
})

// Görsel yükleme: gövde doğrudan dosyanın kendisi (multipart değil)
const IMAGE_TYPES = [
  { ext: 'png', mime: 'image/png', test: b => b.length > 8 && b.readUInt32BE(0) === 0x89504e47 },
  { ext: 'jpg', mime: 'image/jpeg', test: b => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: 'webp', mime: 'image/webp', test: b => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' }
]
admin.post('/upload', express.raw({ type: ['image/png', 'image/jpeg', 'image/webp'], limit: '3mb' }), async (req, res) => {
  const buf = req.body
  if (!Buffer.isBuffer(buf) || !buf.length) return res.status(400).json({ error: 'PNG, JPG veya WebP görsel seçin.' })
  const type = IMAGE_TYPES.find(t => t.test(buf))
  if (!type) return res.status(400).json({ error: 'Dosya geçerli bir PNG, JPG veya WebP görsel değil.' })
  const name = `${randomBytes(12).toString('hex')}.${type.ext}`
  await writeFile(path.join(UPLOAD_DIR, name), buf)
  res.json({ url: `/uploads/${name}` })
})

admin.get('/messages', (_req, res) => {
  res.json(db.prepare('SELECT id, name, email, budget, message, is_read, created_at FROM messages ORDER BY id DESC LIMIT 500').all())
})
admin.patch('/messages/:id', smallJson, (req, res) => {
  db.prepare('UPDATE messages SET is_read = ? WHERE id = ?').run(req.body?.is_read ? 1 : 0, Number(req.params.id))
  res.json({ ok: true })
})
admin.delete('/messages/:id', (req, res) => {
  db.prepare('DELETE FROM messages WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

admin.post('/password', smallJson, changePassword)

app.use('/api/admin', admin)
app.use('/api', (_req, res) => res.status(404).json({ error: 'Bulunamadı' }))

// Hata yakalayıcı: gövde çok büyükse anlaşılır mesaj
app.use((err, _req, res, next) => {
  if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Dosya çok büyük (en fazla 3 MB).' })
  if (err?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Geçersiz istek.' })
  next(err)
})

// ---------------------------------------------------------------------------
//  Üretim: site sayfaları istek anında sunucuda üretilir (SSR) ve önbelleğe alınır
// ---------------------------------------------------------------------------
if (isProd) {
  const ssr = await import(pathToFileURL(path.join(ROOT, 'dist-ssr', 'entry-server.js')).href)
  const template = readFileSync(path.join(DIST, 'index.html'), 'utf8')
  const adminHtml = readFileSync(path.join(DIST, 'admin.html'), 'utf8')

  // Tek bir URL biçimi: sondaki eğik çizgi, /index.html ve .html uzantısı 301 ile temizlenir
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    const [p, q = ''] = req.originalUrl.split('?')
    let clean = p
    if (clean.endsWith('/index.html')) clean = clean.slice(0, -'index.html'.length)
    else if (clean.endsWith('.html')) clean = clean.slice(0, -'.html'.length)
    if (clean.length > 1 && clean.endsWith('/')) clean = clean.replace(/\/+$/, '')
    if (clean !== p) return res.redirect(301, (clean || '/') + (q ? '?' + q : ''))
    next()
  })

  // Yönetim paneli (tek sayfa uygulama)
  app.get(['/yonetim', '/yonetim/*'], (_req, res) => {
    res.set('Cache-Control', 'no-store')
    res.set('X-Frame-Options', 'DENY')
    res.set('Content-Security-Policy', "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'")
    res.type('html').send(adminHtml)
  })

  // Derlenmiş statik dosyalar (HTML'ler hariç: onlar SSR ile üretilir)
  app.use(express.static(DIST, {
    index: false,
    redirect: false,
    setHeaders(res, file) {
      if (file.includes(`${path.sep}assets${path.sep}`)) res.set('Cache-Control', 'public, max-age=31536000, immutable')
      else res.set('Cache-Control', 'public, max-age=86400')
    }
  }))

  app.get('/sitemap.xml', (_req, res) => {
    res.type('application/xml').set('Cache-Control', 'public, max-age=3600')
    res.send(ssr.sitemap(content, (contentUpdatedAt() || '').slice(0, 10)))
  })
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').set('Cache-Control', 'public, max-age=86400')
    res.send(ssr.robots())
  })

  const stateScript = () =>
    `<script id="__content" type="application/json">${JSON.stringify(content).replace(/</g, '\\u003c')}</script>`

  app.get('*', async (req, res, next) => {
    try {
      const url = req.path
      let page = pageCache.get(url)
      if (!page) {
        const { html, head, status } = await ssr.render(url, content)
        page = {
          status,
          body: template.replace('<!--app-head-->', head).replace('<!--app-html-->', html).replace('<!--app-state-->', stateScript())
        }
        // Bilinmeyen adresler önbelleği şişirmesin
        if (status === 200 && pageCache.size < 500) pageCache.set(url, page)
      }
      res.status(page.status).set('Cache-Control', 'no-cache').type('html').send(page.body)
    } catch (err) {
      next(err)
    }
  })
}

app.listen(PORT, HOST, () => console.log(`Sunucu http://${HOST || 'localhost'}:${PORT} adresinde çalışıyor${isProd ? '' : ' (yalnızca API)'}`))

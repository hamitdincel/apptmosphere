import express from 'express'
import compression from 'compression'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { projects } from '../src/data/projects.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const DATA_DIR = path.join(ROOT, 'data')
const MESSAGES = path.join(DATA_DIR, 'messages.json')
const PORT = process.env.PORT || 3001
const isProd = process.env.NODE_ENV === 'production'

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1)
app.use(compression())
app.use(express.json({ limit: '20kb' }))

// API yanıtları arama sonuçlarında görünmesin
app.use('/api', (_req, res, next) => { res.set('X-Robots-Tag', 'noindex'); next() })

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.get('/api/projects', (_req, res) => res.json(projects))

// Basit, bellek içi istek sınırlama: IP başına dakikada 5 mesaj
const hits = new Map()
function rateLimited(ip) {
  const now = Date.now()
  const list = (hits.get(ip) || []).filter(t => now - t < 60_000)
  list.push(now)
  hits.set(ip, list)
  return list.length > 5
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const BUDGETS = ['<50k', '50-150k', '150-300k', '300k+', 'belirsiz']

app.post('/api/contact', async (req, res) => {
  if (rateLimited(req.ip)) return res.status(429).json({ error: 'Çok fazla istek gönderdiniz, bir dakika sonra tekrar deneyin.' })

  const { name, email, budget, message, website } = req.body || {}
  if (website) return res.json({ ok: true }) // bal küpü alanı: botlar doldurur

  const errors = {}
  if (typeof name !== 'string' || name.trim().length < 2) errors.name = 'Adınızı yazın.'
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) errors.email = 'Geçerli bir e-posta adresi yazın.'
  if (budget && !BUDGETS.includes(budget)) errors.budget = 'Geçersiz bütçe seçimi.'
  if (typeof message !== 'string' || message.trim().length < 10) errors.message = 'Projenizi en az birkaç cümleyle anlatın.'
  if (Object.keys(errors).length) return res.status(400).json({ errors })

  const entry = {
    name: name.trim().slice(0, 120),
    email: email.trim().slice(0, 200),
    budget: budget || 'belirsiz',
    message: message.trim().slice(0, 4000),
    createdAt: new Date().toISOString()
  }

  try {
    await mkdir(DATA_DIR, { recursive: true })
    let list = []
    if (existsSync(MESSAGES)) list = JSON.parse(await readFile(MESSAGES, 'utf8'))
    list.push(entry)
    await writeFile(MESSAGES, JSON.stringify(list, null, 2))
    res.json({ ok: true })
  } catch (err) {
    console.error('Mesaj kaydedilemedi:', err)
    res.status(500).json({ error: 'Mesaj kaydedilemedi, lütfen tekrar deneyin.' })
  }
})

app.use('/api', (_req, res) => res.status(404).json({ error: 'Bulunamadı' }))

// Üretimde derleme anında üretilmiş HTML sayfalarını sun
if (isProd) {
  const dist = path.join(ROOT, 'dist')

  // Tek bir URL biçimi: sondaki eğik çizgiyi ve /index.html'i kaldır (301)
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    const [p, q = ''] = req.originalUrl.split('?')
    let clean = p
    if (clean.endsWith('/index.html')) clean = clean.slice(0, -'index.html'.length)
    else if (clean.endsWith('.html') && clean !== '/404.html') clean = clean.slice(0, -'.html'.length)
    if (clean.length > 1 && clean.endsWith('/')) clean = clean.replace(/\/+$/, '')
    if (clean !== p) return res.redirect(301, (clean || '/') + (q ? '?' + q : ''))
    next()
  })

  app.use(express.static(dist, {
    extensions: ['html'],
    redirect: false,
    setHeaders(res, file) {
      if (file.includes(`${path.sep}assets${path.sep}`)) res.set('Cache-Control', 'public, max-age=31536000, immutable')
      else if (file.endsWith('.html')) res.set('Cache-Control', 'no-cache')
      else res.set('Cache-Control', 'public, max-age=86400')
    }
  }))

  // Bilinmeyen adresler gerçek 404 döner (soft 404 olmaz)
  app.use((_req, res) => res.status(404).sendFile(path.join(dist, '404.html')))
}

app.listen(PORT, () => console.log(`API http://localhost:${PORT} adresinde çalışıyor`))

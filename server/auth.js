// Yönetici girişi: scrypt ile şifre özeti, veritabanında saklanan oturumlar,
// giriş denemesi sınırı ve değişiklik isteklerinde köken (Origin) denetimi.
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'
import { db } from './db.js'

const scryptAsync = promisify(scrypt)
const COOKIE = 'appt_admin'
const SESSION_DAYS = 7

export async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await scryptAsync(password, salt, 64, { N: 16384, r: 8, p: 1 })
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`
}

export async function verifyPassword(password, stored) {
  const [, saltHex, keyHex] = String(stored).split('$')
  if (!saltHex || !keyHex) return false
  const key = await scryptAsync(password, Buffer.from(saltHex, 'hex'), 64, { N: 16384, r: 8, p: 1 })
  const expected = Buffer.from(keyHex, 'hex')
  return expected.length === key.length && timingSafeEqual(expected, key)
}

// Kullanıcı yoksa bile aynı süreyi harcamak için sahte özet (kullanıcı adı tahminini zorlaştırır)
const DUMMY_HASH = await hashPassword(randomBytes(16).toString('hex'))

const sha256 = s => createHash('sha256').update(s).digest('hex')

function parseCookies(header = '') {
  const out = {}
  for (const part of header.split(';')) {
    const i = part.indexOf('=')
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim())
  }
  return out
}

// Secure: istek HTTPS ile geldiyse (nginx X-Forwarded-Proto iletir, trust proxy açık)
function setCookie(req, res, value, maxAgeSec) {
  const parts = [`${COOKIE}=${value}`, 'Path=/', 'HttpOnly', 'SameSite=Strict', `Max-Age=${maxAgeSec}`]
  if (req.secure) parts.push('Secure')
  res.append('Set-Cookie', parts.join('; '))
}

// --- Giriş denemesi sınırı: IP başına 15 dakikada 8 başarısız deneme ---
const failures = new Map()
const WINDOW = 15 * 60_000
function tooManyFailures(ip) {
  const now = Date.now()
  const list = (failures.get(ip) || []).filter(t => now - t < WINDOW)
  failures.set(ip, list)
  return list.length >= 8
}
function recordFailure(ip) {
  failures.set(ip, [...(failures.get(ip) || []), Date.now()])
}

export async function login(req, res) {
  const ip = req.ip
  if (tooManyFailures(ip)) {
    return res.status(429).json({ error: 'Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.' })
  }
  const username = String(req.body?.username || '').trim().slice(0, 60)
  const password = String(req.body?.password || '').slice(0, 200)
  const user = db.prepare('SELECT id, username, password_hash FROM users WHERE username = ?').get(username)
  const ok = await verifyPassword(password, user ? user.password_hash : DUMMY_HASH)
  if (!user || !ok) {
    recordFailure(ip)
    return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' })
  }
  failures.delete(ip)
  const token = randomBytes(32).toString('base64url')
  const expires = Date.now() + SESSION_DAYS * 86400_000
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now())
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(sha256(token), user.id, expires)
  setCookie(req, res, token, SESSION_DAYS * 86400)
  res.json({ ok: true, username: user.username })
}

export function logout(req, res) {
  const token = parseCookies(req.headers.cookie)[COOKIE]
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token))
  setCookie(req, res, '', 0)
  res.json({ ok: true })
}

/** Oturum gerektiren uçlar için ara katman */
export function requireAdmin(req, res, next) {
  // Değişiklik isteklerinde köken denetimi (SameSite=Strict çerezine ek koruma)
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const origin = req.headers.origin
    const host = req.headers['x-forwarded-host'] || req.headers.host
    if (origin && new URL(origin).host !== host) return res.status(403).json({ error: 'Geçersiz istek kaynağı.' })
  }
  const token = parseCookies(req.headers.cookie)[COOKIE]
  if (!token) return res.status(401).json({ error: 'Oturum açın.' })
  const row = db.prepare(`SELECT u.id, u.username, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id
                          WHERE s.token_hash = ?`).get(sha256(token))
  if (!row || row.expires_at < Date.now()) return res.status(401).json({ error: 'Oturumun süresi doldu, tekrar giriş yapın.' })
  req.user = { id: row.id, username: row.username }
  next()
}

export async function changePassword(req, res) {
  const current = String(req.body?.current || '')
  const next = String(req.body?.next || '')
  const user = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id)
  if (!(await verifyPassword(current, user.password_hash))) return res.status(400).json({ errors: { current: 'Mevcut şifre hatalı.' } })
  if (next.length < 10) return res.status(400).json({ errors: { next: 'Yeni şifre en az 10 karakter olmalı.' } })
  if (next.length > 200) return res.status(400).json({ errors: { next: 'Şifre çok uzun.' } })
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(await hashPassword(next), req.user.id)
  // Diğer cihazlardaki oturumları kapat, bu oturum kalsın
  const token = parseCookies(req.headers.cookie)[COOKIE]
  db.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').run(req.user.id, sha256(token))
  res.json({ ok: true })
}

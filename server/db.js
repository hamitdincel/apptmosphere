// SQLite veritabanı: içerik, form mesajları, yönetici hesapları ve oturumlar.
// Dosya: data/site.db (sunucuda yükleme betiği bu klasöre dokunmaz).
import Database from 'better-sqlite3'
import { readFileSync, existsSync, mkdirSync, renameSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SECTIONS, validate } from '../shared/schema.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data')
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads')
mkdirSync(UPLOAD_DIR, { recursive: true })

export const db = new Database(path.join(DATA_DIR, 'site.db'))
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS content (
    key        TEXT PRIMARY KEY,
    value      TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    email      TEXT NOT NULL,
    budget     TEXT NOT NULL,
    message    TEXT NOT NULL,
    ip         TEXT,
    is_read    INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
`)

// --- İlk dolum: eksik içerik bölümlerini başlangıç dosyasından ekle ---
const seed = JSON.parse(readFileSync(path.join(ROOT, 'server', 'seed.json'), 'utf8'))
const insertContent = db.prepare('INSERT OR IGNORE INTO content (key, value) VALUES (?, ?)')
for (const s of SECTIONS) {
  const { value, errors } = validate(s.schema, seed[s.key])
  if (errors.length) throw new Error(`seed.json "${s.key}" geçersiz: ${JSON.stringify(errors.slice(0, 3))}`)
  insertContent.run(s.key, JSON.stringify(value))
}

// --- Eski sürümden kalan data/messages.json varsa veritabanına taşı ---
const OLD_MESSAGES = path.join(DATA_DIR, 'messages.json')
if (existsSync(OLD_MESSAGES)) {
  const old = JSON.parse(readFileSync(OLD_MESSAGES, 'utf8') || '[]')
  const ins = db.prepare('INSERT INTO messages (name, email, budget, message, created_at) VALUES (?, ?, ?, ?, ?)')
  db.transaction(() => { for (const m of old) ins.run(m.name, m.email, m.budget || 'belirsiz', m.message, m.createdAt || new Date().toISOString()) })()
  renameSync(OLD_MESSAGES, OLD_MESSAGES + '.tasindi')
  console.log(`${old.length} eski mesaj veritabanına taşındı.`)
}

// --- İçerik ---
export function loadContent() {
  const out = {}
  for (const row of db.prepare('SELECT key, value FROM content').all()) out[row.key] = JSON.parse(row.value)
  return out
}

export function saveContent(key, value) {
  db.prepare(`INSERT INTO content (key, value, updated_at) VALUES (?, ?, datetime('now'))
              ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`)
    .run(key, JSON.stringify(value))
}

export function contentUpdatedAt() {
  return db.prepare('SELECT MAX(updated_at) AS t FROM content').get().t
}

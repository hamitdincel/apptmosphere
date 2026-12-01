// Yönetici hesabı oluşturur ya da şifresini sıfırlar. Rastgele güçlü bir şifre üretip
// BİR KEZ ekrana yazar. Kullanım:  npm run yonetici -- <kullanıcı_adı>
import { randomBytes } from 'node:crypto'
import { db } from './db.js'
import { hashPassword } from './auth.js'

const username = (process.argv[2] || 'admin').trim()
if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
  console.error('Kullanıcı adı 3–40 karakter; harf, rakam, nokta, tire veya alt çizgi olmalı.')
  process.exit(1)
}
// Karışabilecek karakterler (0/O, 1/l/I) olmadan 20 karakter
const ALPHABET = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const password = Array.from(randomBytes(20), b => ALPHABET[b % ALPHABET.length]).join('')
const hash = await hashPassword(password)

const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username)
if (existing) {
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, existing.id)
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(existing.id)
} else {
  db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(username, hash)
}

console.log('')
console.log('  ############################################################')
console.log(`  #  Yönetici ${existing ? 'şifresi SIFIRLANDI' : 'hesabı OLUŞTURULDU'} — bu şifre bir daha gösterilmez`)
console.log('  ############################################################')
console.log(`  Panel       : /yonetim`)
console.log(`  Kullanıcı   : ${username}`)
console.log(`  Şifre       : ${password}`)
console.log('  ############################################################')
console.log('')

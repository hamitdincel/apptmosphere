# Apptmosphere

Mobil uygulama stüdyosu web sitesi. Ön yüz Vue 3 + Vite, arka uç Node.js + Express.

## Kurulum

```bash
npm install
```

## Geliştirme

```bash
npm run dev
```

- Site: http://localhost:5173
- API: http://localhost:3001 (Vite, `/api` isteklerini buraya yönlendirir)

## Üretim

```bash
npm run build   # dist/ klasörünü oluşturur, her sayfayı HTML olarak üretir (prerender)
npm start       # Express hem API'yi hem dist/ içindeki siteyi 3001 portunda sunar
```

Port değiştirmek için: `PORT=8080 npm start`
Alan adı farklıysa: `SITE_URL=https://alanadiniz.com npm run build` (canonical, sitemap ve yapısal veri bu adresi kullanır).

## SEO

- Her sayfa derleme anında tam HTML olarak üretilir (`scripts/prerender.js`), tarayıcıda Vue ile canlanır.
- Sayfalar: `/`, `/hizmetler`, `/projeler`, `/surec`, `/sss`, `/iletisim` ve hizmet detayları `/ios-uygulama-gelistirme`, `/android-uygulama-gelistirme`, `/mobil-uygulama-tasarimi`.
- Alt sayfa metinleri `src/data/pages.js`, hizmet detayları `src/data/services.js` içinde. Yeni hizmet sayfası için `services.js` dosyasına kayıt eklemek yeterli; rota, sitemap ve yapısal veri otomatik oluşur.
- Başlık, açıklama, canonical, Open Graph ve JSON-LD (ProfessionalService, WebSite, Service, BreadcrumbList, FAQPage) `src/seo.js` içinde.
- `sitemap.xml` ve `robots.txt` derleme sırasında üretilir. Bilinmeyen adresler gerçek 404 döner; sondaki `/` ve `.html` 301 ile temiz adrese yönlenir.
- Site bilgileri (alan adı, e-posta, sosyal profiller): `src/data/site.js`. SSS metinleri: `src/data/faqs.js`.

## API

| Yöntem | Yol | Açıklama |
|---|---|---|
| GET | `/api/health` | Sağlık kontrolü |
| GET | `/api/projects` | Proje listesi (`src/data/projects.js`, örnek veri) |
| POST | `/api/contact` | İletişim formu. Alanlar: `name`, `email`, `budget`, `message`. Mesajlar `data/messages.json` dosyasına kaydedilir. |

İletişim formunda doğrulama, IP başına dakikada 5 istek sınırı ve bot tuzağı (gizli `website` alanı) vardır.

## Yapı

```
server/index.js         Express API ve üretim sunucusu
scripts/prerender.js    Sayfaları HTML olarak üretir, sitemap/robots yazar
src/App.vue             Sayfa iskeleti (header, RouterView, footer)
src/pages/              Ana sayfa, Hizmetler, Projeler, Süreç, SSS, İletişim, hizmet detay şablonu, 404
src/components/         Header, Hero, Hizmetler, İşler, Süreç, SSS, İletişim, Footer, LogoMark
src/data/               Site bilgileri, hizmet içerikleri, SSS, projeler
src/seo.js              Meta etiketler ve yapısal veri
src/style.css           Renkler ve ortak stiller
public/favicon.svg      Logo
data/messages.json      Gelen form mesajları (git'e eklenmez)
```

## Yapılacaklar

- `src/data/projects.js` içindeki örnek projeleri gerçek işlerle değiştirin.
- Footer'daki e-posta adresini gerçek adresle değiştirin.
- Form mesajlarının e-posta ile gelmesi için Nodemailer veya Resend gibi bir servis ekleyin.

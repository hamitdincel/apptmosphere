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

## İçerik ve yönetim paneli

Sitenin tüm içeriği SQLite veritabanında (`data/site.db`) durur ve `/yonetim`
adresindeki panelden düzenlenir. Veritabanı ilk açılışta `server/seed.json`
dosyasındaki başlangıç içeriğiyle dolar.

```bash
npm run yonetici -- admin    # yönetici hesabı oluşturur / şifre sıfırlar (şifre bir kez gösterilir)
```

- Panel formları `shared/schema.js` içindeki şemadan otomatik oluşur; sunucu da
  kaydedilen veriyi aynı şemayla doğrular. Yeni bir alan için yalnızca şemaya ekleme yapın
  ve bileşende kullanın.
- Sayfalar istek anında sunucuda üretilir (SSR) ve önbelleğe alınır; panelden
  kaydedince önbellek temizlenir.
- Sitemap ve robots.txt sunucu tarafından içerikten üretilir.

## SEO

- Başlık, açıklama, canonical, Open Graph ve JSON-LD (ProfessionalService, WebSite, Service, BreadcrumbList, FAQPage): `src/seo.js`, değerler panelden.
- Bilinmeyen adresler gerçek 404 döner; sondaki `/` ve `.html` 301 ile temiz adrese yönlenir.
- Alan adı: derlemede `SITE_URL` (varsayılan `https://www.apptmosphere.com`).

## API

| Yöntem | Yol | Açıklama |
|---|---|---|
| GET | `/api/health` | Sağlık kontrolü |
| * | `/api/admin/*` | Panel API'si (oturum gerekir) |
| GET | `/api/content` | Sitenin tüm (herkese açık) içeriği |
| POST | `/api/contact` | İletişim formu. Alanlar: `name`, `email`, `budget`, `message`. Mesajlar veritabanına kaydedilir, panelde görünür. |

İletişim formunda doğrulama, IP başına dakikada 5 istek sınırı ve bot tuzağı (gizli `website` alanı) vardır.

## Yapı

```
server/index.js         Express: API, panel API'si, SSR ve önbellek
server/db.js            SQLite (içerik, mesajlar, yönetici, oturumlar)
server/auth.js          Giriş, oturum, şifre
server/yonetici.js      Yönetici hesabı oluşturma / şifre sıfırlama
server/seed.json        Başlangıç içeriği
shared/schema.js        İçerik şeması ve doğrulama (panel + sunucu)
src/                    Site (Vue): sayfalar, bileşenler, SEO
src/admin/              Yönetim paneli (Vue)
deploy/                 Sunucuya yükleme betikleri; ayarlar için deploy/ayarlar.env.ornek'i
                        deploy/ayarlar.env olarak kopyalayıp doldurun (git'e eklenmez)
data/                   Veritabanı ve yüklenen görseller (git'e eklenmez)
```

## Yapılacaklar

- Paneldeki **Projeler** bölümünden örnek projeleri gerçek işlerle değiştirin.
- Form mesajlarının e-postayla da gelmesi için bir e-posta servisi (SMTP) eklenebilir.

// Sitenin genel bilgileri. Alan adı değişirse yalnızca SITE_URL'yi güncelleyin
// (veya build sırasında SITE_URL ortam değişkeni verin: SITE_URL=https://ornek.com npm run build).
// __SITE_URL__ değeri vite.config.js içinde tanımlanır.
export const site = {
  url: __SITE_URL__.replace(/\/$/, ''),
  name: 'Apptmosphere',
  legalName: 'Apptmosphere',
  email: 'hello@apptmosphere.com',
  city: 'İstanbul',
  country: 'TR',
  locale: 'tr_TR',
  themeColor: '#0f1115',
  logo: '/icon-512.png',
  ogImage: '/og-image.png',
  // Sosyal medya profilleri (Google bilgi paneli için). Varsa ekleyin.
  sameAs: [
    // 'https://www.linkedin.com/company/apptmosphere',
    // 'https://www.instagram.com/apptmosphere',
  ]
}

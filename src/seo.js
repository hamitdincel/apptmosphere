import { site } from './data/site.js'
import { services, serviceBySlug } from './data/services.js'
import { homeFaqs } from './data/faqs.js'
import { pages } from './data/pages.js'

const abs = path => site.url + (path === '/' ? '/' : path)
const ORG_ID = `${site.url}/#organization`
const WEBSITE_ID = `${site.url}/#website`

const organization = () => ({
  '@type': 'ProfessionalService',
  '@id': ORG_ID,
  name: site.name,
  legalName: site.legalName,
  url: abs('/'),
  logo: { '@type': 'ImageObject', url: abs(site.logo), width: 512, height: 512 },
  image: abs(site.ogImage),
  email: site.email,
  description: 'Apptmosphere, iOS ve Android için uçtan uca mobil uygulama tasarlayan ve geliştiren bir yazılım stüdyosudur.',
  address: { '@type': 'PostalAddress', addressLocality: site.city, addressCountry: site.country },
  areaServed: { '@type': 'Country', name: 'Türkiye' },
  knowsAbout: ['Mobil uygulama geliştirme', 'iOS uygulama geliştirme', 'Android uygulama geliştirme', 'Swift', 'SwiftUI', 'Kotlin', 'Jetpack Compose', 'UI/UX tasarım'],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Mobil uygulama hizmetleri',
    itemListElement: services.map(s => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.name, url: abs('/' + s.slug) }
    }))
  },
  ...(site.sameAs.length ? { sameAs: site.sameAs } : {})
})

const breadcrumb = items => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) }))
})

const faqPage = (faqs, path) => ({
  '@type': 'FAQPage',
  '@id': abs(path) + '#sss',
  mainEntity: faqs.map(f => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a }
  }))
})

// Her sayfanın başlık, açıklama ve yapısal verisi
export function pageSeo(routeName, params = {}) {
  if (routeName === 'home') {
    return {
      path: '/',
      title: 'Mobil Uygulama Geliştirme | iOS ve Android | Apptmosphere',
      description: 'İstanbul merkezli mobil uygulama geliştirme şirketi. iOS ve Android için native uygulama tasarımı, geliştirme ve App Store / Google Play yayını. İlk görüşme ücretsiz.',
      schema: [
        organization(),
        {
          '@type': 'WebSite',
          '@id': WEBSITE_ID,
          url: abs('/'),
          name: site.name,
          inLanguage: 'tr-TR',
          publisher: { '@id': ORG_ID }
        },
        {
          '@type': 'WebPage',
          '@id': abs('/') + '#webpage',
          url: abs('/'),
          name: 'Mobil Uygulama Geliştirme | iOS ve Android',
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORG_ID },
          inLanguage: 'tr-TR'
        }
      ]
    }
  }

  if (routeName === 'page') {
    const p = pages[params.page]
    const pageType = { hizmetler: 'CollectionPage', projeler: 'CollectionPage', iletisim: 'ContactPage' }[params.page] || 'WebPage'
    return {
      path: p.path,
      title: p.metaTitle,
      description: p.metaDescription,
      schema: [
        organization(),
        {
          '@type': pageType,
          '@id': abs(p.path) + '#webpage',
          url: abs(p.path),
          name: p.metaTitle,
          description: p.metaDescription,
          isPartOf: { '@id': WEBSITE_ID },
          about: { '@id': ORG_ID },
          inLanguage: 'tr-TR'
        },
        breadcrumb([{ name: 'Ana sayfa', path: '/' }, { name: p.name, path: p.path }]),
        ...(params.page === 'sss' ? [faqPage(homeFaqs, p.path)] : [])
      ]
    }
  }

  if (routeName === 'service') {
    const s = serviceBySlug[params.slug]
    if (!s) return pageSeo('notfound')
    const path = '/' + s.slug
    return {
      path,
      title: s.metaTitle,
      description: s.metaDescription,
      schema: [
        organization(),
        {
          '@type': 'Service',
          '@id': abs(path) + '#service',
          name: s.name,
          serviceType: s.name,
          description: s.metaDescription,
          url: abs(path),
          provider: { '@id': ORG_ID },
          areaServed: { '@type': 'Country', name: 'Türkiye' },
          inLanguage: 'tr-TR'
        },
        breadcrumb([
          { name: 'Ana sayfa', path: '/' },
          { name: 'Hizmetler', path: '/hizmetler' },
          { name: s.name, path }
        ]),
        faqPage(s.faqs, path)
      ]
    }
  }

  return {
    path: null,
    title: 'Sayfa bulunamadı | Apptmosphere',
    description: 'Aradığınız sayfa taşınmış ya da kaldırılmış olabilir.',
    noindex: true,
    schema: []
  }
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Prerender sırasında <head> içine yazılan etiketler
export function renderHead(seo) {
  const url = seo.path ? abs(seo.path) : null
  const img = abs(site.ogImage)
  const tags = [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="robots" content="${seo.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}" />`,
    url && `<link rel="canonical" href="${url}" />`,
    url && `<link rel="alternate" hreflang="tr-TR" href="${url}" />`,
    url && `<link rel="alternate" hreflang="x-default" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.name)}" />`,
    `<meta property="og:locale" content="${site.locale}" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    url && `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Apptmosphere – iOS ve Android mobil uygulama geliştirme" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`
  ]
  if (seo.schema.length) {
    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': seo.schema }).replace(/</g, '\\u003c')
    tags.push(`<script type="application/ld+json">${json}</script>`)
  }
  return tags.filter(Boolean).join('\n    ')
}

// İstemci tarafında sayfa değişince başlık/açıklama/canonical'ı günceller
export function applyHead(seo) {
  if (typeof document === 'undefined') return
  document.title = seo.title
  const set = (sel, attr, val) => { const el = document.head.querySelector(sel); if (el) el.setAttribute(attr, val) }
  set('meta[name="description"]', 'content', seo.description)
  set('meta[property="og:title"]', 'content', seo.title)
  set('meta[property="og:description"]', 'content', seo.description)
  set('meta[name="twitter:title"]', 'content', seo.title)
  set('meta[name="twitter:description"]', 'content', seo.description)
  if (seo.path) {
    set('link[rel="canonical"]', 'href', abs(seo.path))
    set('meta[property="og:url"]', 'content', abs(seo.path))
  }
}

export const sitemapPaths = ['/', ...Object.values(pages).map(p => p.path), ...services.map(s => '/' + s.slug)]

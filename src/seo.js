import { PAGE_PATHS } from '../shared/schema.js'
import { SITE_URL } from './content.js'

const abs = path => SITE_URL + (path === '/' ? '/' : path)
const ORG_ID = `${SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`
const LOGO = '/icon-512.png'
const OG_IMAGE = '/og-image.png'

function organization(c) {
  const s = c.site
  return {
    '@type': 'ProfessionalService',
    '@id': ORG_ID,
    name: s.name,
    ...(s.legalName ? { legalName: s.legalName } : {}),
    url: abs('/'),
    logo: { '@type': 'ImageObject', url: abs(LOGO), width: 512, height: 512 },
    image: abs(OG_IMAGE),
    email: s.email,
    ...(s.phone ? { telephone: s.phone } : {}),
    ...(s.description ? { description: s.description } : {}),
    address: { '@type': 'PostalAddress', addressLocality: s.city, addressCountry: 'TR' },
    areaServed: { '@type': 'Country', name: 'Türkiye' },
    ...(s.knowsAbout.length ? { knowsAbout: s.knowsAbout } : {}),
    ...(c.services.length ? {
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Mobil uygulama hizmetleri',
        itemListElement: c.services.map(x => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name: x.name, url: abs('/' + x.slug) }
        }))
      }
    } : {}),
    ...(s.sameAs.length ? { sameAs: s.sameAs } : {})
  }
}

const breadcrumb = items => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) }))
})

const faqPage = (faqs, path) => ({
  '@type': 'FAQPage',
  '@id': abs(path) + '#sss',
  mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
})

// Rota için başlık, açıklama ve yapısal veri
export function pageSeo(c, meta) {
  if (meta.seo === 'home') {
    return {
      path: '/',
      title: c.home.seoTitle,
      description: c.home.seoDescription,
      schema: [
        organization(c),
        { '@type': 'WebSite', '@id': WEBSITE_ID, url: abs('/'), name: c.site.name, inLanguage: 'tr-TR', publisher: { '@id': ORG_ID } },
        { '@type': 'WebPage', '@id': abs('/') + '#webpage', url: abs('/'), name: c.home.seoTitle, isPartOf: { '@id': WEBSITE_ID }, about: { '@id': ORG_ID }, inLanguage: 'tr-TR' }
      ]
    }
  }

  if (meta.seo === 'page') {
    const p = c.pages[meta.page]
    const path = PAGE_PATHS[meta.page]
    const type = { hizmetler: 'CollectionPage', projeler: 'CollectionPage', iletisim: 'ContactPage' }[meta.page] || 'WebPage'
    return {
      path,
      title: p.metaTitle,
      description: p.metaDescription,
      schema: [
        organization(c),
        { '@type': type, '@id': abs(path) + '#webpage', url: abs(path), name: p.metaTitle, description: p.metaDescription, isPartOf: { '@id': WEBSITE_ID }, about: { '@id': ORG_ID }, inLanguage: 'tr-TR' },
        breadcrumb([{ name: 'Ana sayfa', path: '/' }, { name: p.name, path }]),
        ...(meta.page === 'sss' && c.faqs.length ? [faqPage(c.faqs, path)] : [])
      ]
    }
  }

  if (meta.seo === 'service') {
    const s = c.services.find(x => x.slug === meta.slug)
    const path = '/' + s.slug
    return {
      path,
      title: s.metaTitle,
      description: s.metaDescription,
      schema: [
        organization(c),
        { '@type': 'Service', '@id': abs(path) + '#service', name: s.name, serviceType: s.name, description: s.metaDescription, url: abs(path), provider: { '@id': ORG_ID }, areaServed: { '@type': 'Country', name: 'Türkiye' }, inLanguage: 'tr-TR' },
        breadcrumb([{ name: 'Ana sayfa', path: '/' }, { name: c.pages.hizmetler.name, path: PAGE_PATHS.hizmetler }, { name: s.name, path }]),
        ...(s.faqs.length ? [faqPage(s.faqs, path)] : [])
      ]
    }
  }

  return {
    path: null,
    title: `Sayfa bulunamadı | ${c.site.name}`,
    description: 'Aradığınız sayfa taşınmış ya da kaldırılmış olabilir.',
    noindex: true,
    schema: []
  }
}

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Sunucuda <head> içine yazılan etiketler
export function renderHead(c, seo) {
  const url = seo.path ? abs(seo.path) : null
  const img = abs(OG_IMAGE)
  const tags = [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="robots" content="${seo.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'}" />`,
    url && `<link rel="canonical" href="${url}" />`,
    url && `<link rel="alternate" hreflang="tr-TR" href="${url}" />`,
    url && `<link rel="alternate" hreflang="x-default" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(c.site.name)}" />`,
    `<meta property="og:locale" content="tr_TR" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    url && `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(c.site.name)} – iOS ve Android mobil uygulama geliştirme" />`,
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

// Tarayıcıda sayfa değişince başlık/açıklama/canonical'ı günceller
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

export function sitemap(c, lastmod) {
  const paths = ['/', ...Object.values(PAGE_PATHS), ...c.services.map(s => '/' + s.slug)]
  const date = lastmod || new Date().toISOString().slice(0, 10)
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(p => `  <url>
    <loc>${abs(p)}</loc>
    <lastmod>${date}</lastmod>
  </url>`).join('\n')}
</urlset>
`
}

export function robots() {
  return `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE_URL}/sitemap.xml
`
}

// İçerik şeması: yönetim panelindeki formlar buradan oluşur, sunucu da kaydedilen
// veriyi aynı kurallarla doğrular. Hem tarayıcıda hem Node'da çalışır (bağımlılık yok).

export const ICONS = {
  ekran: { label: 'Ekran / tasarım', d: 'M4 5h16v10H4z M8 19h8 M12 15v4' },
  telefon: { label: 'Telefon', d: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M11 18h2' },
  android: { label: 'Android', d: 'M6 9h12v9a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z M8 9a4 4 0 0 1 8 0 M9 5L8 3 M15 5l1-2' },
  sunucu: { label: 'Sunucu / API', d: 'M4 6h16v4H4z M4 14h16v4H4z M7 8h.01 M7 16h.01' },
  indir: { label: 'İndirme / yayın', d: 'M12 3v12 M7 10l5 5 5-5 M5 21h14' },
  grafik: { label: 'Grafik / büyüme', d: 'M4 17l5-5 4 4 7-7 M14 9h6v6' },
  kalkan: { label: 'Güvenlik', d: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' },
  sohbet: { label: 'Destek / sohbet', d: 'M4 5h16v11H8l-4 4z' }
}

// Sitenin sabit sayfaları: bu adresler hizmet sayfası slug'ı olarak kullanılamaz
export const PAGE_PATHS = {
  hizmetler: '/hizmetler',
  projeler: '/projeler',
  surec: '/surec',
  sss: '/sss',
  iletisim: '/iletisim'
}
export const RESERVED_SLUGS = [...Object.keys(PAGE_PATHS), 'yonetim', 'api', 'uploads', 'assets', 'admin', 'sitemap', 'robots']

// --- Alan yardımcıları ---
const text = (key, label, o = {}) => ({ key, label, type: 'text', max: 200, ...o })
const area = (key, label, o = {}) => ({ key, label, type: 'textarea', max: 2000, ...o })
const list = (key, label, of, o = {}) => ({ key, label, type: 'list', of, max: 50, ...o })
const obj = (fields, o = {}) => ({ type: 'object', fields, ...o })

const SEO_TITLE = { max: 70, help: 'Google sonuçlarında görünen başlık. 50–60 karakter idealdir.', required: true }
const SEO_DESC = { max: 170, help: 'Google sonuçlarında başlığın altındaki açıklama. 120–160 karakter idealdir.', required: true }

const sectionsField = list('sections', 'Metin bölümleri', obj([
  text('h2', 'Bölüm başlığı (H2)', { required: true, max: 120 }),
  list('paragraphs', 'Paragraflar', { type: 'textarea', max: 2000 }, { max: 10, addLabel: 'Paragraf ekle' }),
  list('list', 'Madde listesi', { type: 'text', max: 200 }, { max: 20, addLabel: 'Madde ekle' })
]), { max: 10, itemTitle: 'h2', addLabel: 'Bölüm ekle' })

const faqItem = obj([
  text('q', 'Soru', { required: true, max: 200 }),
  area('a', 'Cevap', { required: true, max: 1500 })
])

const pageFields = (extra = []) => obj([
  text('name', 'Menü / breadcrumb adı', { required: true, max: 40 }),
  text('h1', 'Sayfa başlığı (H1)', { required: true, max: 120 }),
  area('lead', 'Başlık altı açıklama', { max: 400 }),
  text('metaTitle', 'SEO başlığı', SEO_TITLE),
  area('metaDescription', 'SEO açıklaması', SEO_DESC),
  ...extra
])

// --- Bölümler (panelde sol menü sırası) ---
export const SECTIONS = [
  {
    key: 'site',
    label: 'Genel bilgiler',
    help: 'Footer, iletişim bilgileri ve Google için firma bilgileri.',
    schema: obj([
      text('name', 'Firma / site adı', { required: true, max: 60 }),
      text('legalName', 'Resmi unvan', { max: 120 }),
      text('email', 'E-posta', { required: true, format: 'email' }),
      text('phone', 'Telefon', { max: 30, help: 'Boş bırakılırsa sitede gösterilmez.' }),
      text('city', 'Şehir', { required: true, max: 40 }),
      area('footerText', 'Footer açıklaması', { max: 200 }),
      area('description', 'Firma açıklaması (Google yapısal verisi)', { max: 400 }),
      list('knowsAbout', 'Uzmanlık alanları (Google yapısal verisi)', { type: 'text', max: 60 }, { max: 20, addLabel: 'Alan ekle' }),
      list('sameAs', 'Sosyal medya profilleri', { type: 'text', format: 'url', max: 300, placeholder: 'https://www.linkedin.com/company/...' }, { max: 10, addLabel: 'Profil ekle' })
    ])
  },
  {
    key: 'home',
    label: 'Ana sayfa',
    schema: obj([
      text('seoTitle', 'SEO başlığı', SEO_TITLE),
      area('seoDescription', 'SEO açıklaması', SEO_DESC),
      text('eyebrow', 'Üst satır (yeşil, H1\'in parçası)', { max: 100 }),
      area('title', 'Büyük başlık (H1)', { required: true, max: 120 }),
      area('lead', 'Başlık altı metin', { max: 400 }),
      text('primaryButton', 'Birinci düğme (İletişim\'e gider)', { required: true, max: 40 }),
      text('secondaryButton', 'İkinci düğme (Projeler\'e gider)', { required: true, max: 40 }),
      list('facts', 'Kısa bilgiler', obj([
        text('value', 'Değer', { required: true, max: 40 }),
        text('label', 'Açıklama', { max: 60 })
      ]), { max: 4, itemTitle: 'value', addLabel: 'Bilgi ekle' }),
      text('servicesTitle', 'Hizmetler bölümü başlığı', { required: true, max: 120 }),
      area('servicesLead', 'Hizmetler bölümü açıklaması', { max: 400 }),
      text('workTitle', 'Projeler bölümü başlığı', { required: true, max: 120 }),
      area('workLead', 'Projeler bölümü açıklaması', { max: 400 }),
      { key: 'workCount', label: 'Ana sayfada gösterilecek proje sayısı', type: 'number', min: 0, max: 12 },
      text('processTitle', 'Süreç bölümü başlığı', { required: true, max: 120 }),
      area('processLead', 'Süreç bölümü açıklaması', { max: 400 }),
      text('faqTitle', 'SSS bölümü başlığı', { required: true, max: 120 }),
      { key: 'faqCount', label: 'Ana sayfada gösterilecek soru sayısı', type: 'number', min: 0, max: 20 }
    ])
  },
  {
    key: 'cards',
    label: 'Hizmet kartları',
    help: 'Ana sayfada ve Hizmetler sayfasında görünen kartlar.',
    schema: list(null, 'Kartlar', obj([
      text('title', 'Başlık', { required: true, max: 60 }),
      area('text', 'Açıklama', { required: true, max: 300 }),
      { key: 'icon', label: 'Simge', type: 'select', options: Object.entries(ICONS).map(([value, i]) => ({ value, label: i.label })), required: true },
      { key: 'link', label: 'Detay sayfası', type: 'servicelink', help: 'Seçilirse kartın altında "daha fazla bilgi" bağlantısı çıkar.' }
    ]), { max: 12, itemTitle: 'title', addLabel: 'Kart ekle' })
  },
  {
    key: 'services',
    label: 'Hizmet sayfaları',
    help: 'Her kayıt ayrı bir sayfadır (ör. /ios-uygulama-gelistirme). Menü, sitemap ve Google verisi otomatik güncellenir.',
    schema: list(null, 'Sayfalar', obj([
      text('slug', 'Adres (slug)', { required: true, max: 80, format: 'slug', help: 'Küçük harf, rakam ve tire. Örn: flutter-uygulama-gelistirme. Değiştirirseniz eski adres 404 verir.' }),
      text('name', 'Hizmet adı', { required: true, max: 80 }),
      text('h1', 'Sayfa başlığı (H1)', { required: true, max: 120 }),
      area('lead', 'Başlık altı açıklama', { required: true, max: 400 }),
      text('metaTitle', 'SEO başlığı', SEO_TITLE),
      area('metaDescription', 'SEO açıklaması', SEO_DESC),
      list('highlights', 'Kısa bilgiler', obj([
        text('value', 'Değer', { required: true, max: 40 }),
        text('label', 'Açıklama', { max: 60 })
      ]), { max: 4, itemTitle: 'value', addLabel: 'Bilgi ekle' }),
      sectionsField,
      list('faqs', 'Sık sorulan sorular', faqItem, { max: 15, itemTitle: 'q', addLabel: 'Soru ekle' })
    ]), { max: 30, itemTitle: 'name', addLabel: 'Hizmet sayfası ekle', unique: 'slug' })
  },
  {
    key: 'projects',
    label: 'Projeler',
    schema: list(null, 'Projeler', obj([
      text('name', 'Proje adı', { required: true, max: 60 }),
      text('category', 'Sektör / kategori', { max: 40 }),
      { key: 'platforms', label: 'Platformlar', type: 'checks', options: ['iOS', 'Android', 'Web'] },
      area('summary', 'Kısa açıklama', { required: true, max: 300 }),
      { key: 'image', label: 'Kapak görseli', type: 'image', help: 'PNG, JPG veya WebP, en fazla 3 MB. Yatay (16:9) görsel önerilir. Boşsa renkli telefon çizimi gösterilir.' },
      { key: 'color', label: 'Kapak rengi', type: 'color', required: true },
      text('link', 'Bağlantı (App Store, Google Play veya web)', { format: 'url', max: 300, placeholder: 'https://apps.apple.com/...' })
    ]), { max: 60, itemTitle: 'name', addLabel: 'Proje ekle' })
  },
  {
    key: 'steps',
    label: 'Süreç adımları',
    schema: list(null, 'Adımlar', obj([
      text('title', 'Adım adı', { required: true, max: 40 }),
      text('time', 'Süre', { max: 30 }),
      area('text', 'Açıklama', { required: true, max: 300 })
    ]), { max: 8, itemTitle: 'title', addLabel: 'Adım ekle' })
  },
  {
    key: 'faqs',
    label: 'Sık sorulan sorular',
    help: 'SSS sayfasında tamamı, ana sayfada ilk birkaçı görünür.',
    schema: list(null, 'Sorular', faqItem, { max: 40, itemTitle: 'q', addLabel: 'Soru ekle' })
  },
  {
    key: 'pages',
    label: 'Alt sayfalar',
    help: 'Hizmetler, Projeler, Süreç, SSS ve İletişim sayfalarının başlıkları ve SEO bilgileri.',
    schema: obj([
      { ...pageFields([sectionsField]), key: 'hizmetler', label: 'Hizmetler (/hizmetler)' },
      { ...pageFields(), key: 'projeler', label: 'Projeler (/projeler)' },
      { ...pageFields([sectionsField]), key: 'surec', label: 'Süreç (/surec)' },
      { ...pageFields(), key: 'sss', label: 'SSS (/sss)' },
      { ...pageFields(), key: 'iletisim', label: 'İletişim (/iletisim)' }
    ])
  },
  {
    key: 'cta',
    label: 'İletişim bandı',
    help: 'Sayfaların altındaki yeşil "teklif alın" bandı.',
    schema: obj([
      text('title', 'Başlık', { required: true, max: 120 }),
      area('text', 'Metin', { max: 300 }),
      text('button', 'Düğme yazısı', { required: true, max: 40 })
    ])
  },
  {
    key: 'contact',
    label: 'İletişim formu',
    schema: obj([
      list('points', 'Formun yanındaki maddeler', { type: 'text', max: 120 }, { max: 8, addLabel: 'Madde ekle' }),
      list('budgets', 'Bütçe seçenekleri', obj([
        text('value', 'Kod', { required: true, max: 20, format: 'code', help: 'Gelen mesajlarda görünür. Örn: 50-150k' }),
        text('label', 'Görünen yazı', { required: true, max: 60 })
      ]), { max: 10, itemTitle: 'label', addLabel: 'Seçenek ekle', unique: 'value' }),
      text('messagePlaceholder', 'Mesaj kutusundaki örnek yazı', { max: 200 }),
      text('successTitle', 'Gönderim sonrası başlık', { required: true, max: 120 }),
      area('successText', 'Gönderim sonrası metin', { max: 300 })
    ])
  }
]

export const SECTION_KEYS = SECTIONS.map(s => s.key)

// --- Doğrulama ---
const RE = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  url: /^https?:\/\/[^\s<>"]+$/i,
  slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  code: /^[A-Za-z0-9<>+._-]+$/,
  color: /^#[0-9a-fA-F]{6}$/,
  image: /^\/uploads\/[a-f0-9]{24}\.(png|jpe?g|webp)$/
}

/**
 * Değeri şemaya göre temizler ve doğrular.
 * Dönüş: { value, errors: [{ path, message }] }
 * Şemada olmayan alanlar atılır; metinler kırpılır.
 */
export function validate(schema, input, ctx = {}) {
  const errors = []
  const value = walk(schema, input, '', errors, ctx)
  return { value, errors }
}

function walk(f, v, path, errors, ctx) {
  const err = message => errors.push({ path, message })
  switch (f.type) {
    case 'object': {
      const src = v && typeof v === 'object' && !Array.isArray(v) ? v : {}
      const out = {}
      for (const sub of f.fields) out[sub.key] = walk(sub, src[sub.key], path ? `${path}.${sub.key}` : sub.key, errors, ctx)
      return out
    }
    case 'list': {
      const src = Array.isArray(v) ? v : []
      if (src.length > f.max) err(`En fazla ${f.max} öğe eklenebilir.`)
      const out = src.slice(0, f.max).map((x, i) => walk(f.of, x, `${path}[${i}]`, errors, ctx))
      if (f.unique) {
        const seen = new Set()
        out.forEach((x, i) => {
          const k = x[f.unique]
          if (k && seen.has(k)) errors.push({ path: `${path}[${i}].${f.unique}`, message: 'Bu değer başka bir kayıtta da kullanılıyor.' })
          seen.add(k)
        })
      }
      return out
    }
    case 'number': {
      let n = typeof v === 'number' ? v : parseInt(v, 10)
      if (!Number.isFinite(n)) n = f.min ?? 0
      return Math.min(f.max ?? n, Math.max(f.min ?? n, Math.round(n)))
    }
    case 'checks': {
      const src = Array.isArray(v) ? v : []
      return f.options.filter(o => src.includes(o))
    }
    case 'select': {
      const ok = f.options.some(o => o.value === v)
      if (!ok) { if (f.required) err('Bir seçenek seçin.'); return f.options[0].value }
      return v
    }
    case 'servicelink': {
      if (!v) return ''
      const s = typeof v === 'string' ? v : ''
      if (!/^\/[a-z0-9-]*$/.test(s)) { err('Geçersiz bağlantı.'); return '' }
      return s
    }
    case 'color': {
      const s = typeof v === 'string' ? v.trim() : ''
      if (!RE.color.test(s)) { err('Renk #RRGGBB biçiminde olmalı.'); return '#00a86b' }
      return s.toLowerCase()
    }
    case 'image': {
      const s = typeof v === 'string' ? v.trim() : ''
      if (s && !RE.image.test(s)) { err('Geçersiz görsel.'); return '' }
      return s
    }
    default: { // text, textarea
      let s = typeof v === 'string' ? v : (typeof v === 'number' ? String(v) : '')
      s = f.type === 'textarea' ? s.replace(/\r\n/g, '\n').trim() : s.replace(/\s+/g, ' ').trim()
      if (f.required && !s) err('Bu alan zorunlu.')
      if (f.max && s.length > f.max) err(`En fazla ${f.max} karakter (şu an ${s.length}).`)
      if (s && f.format && RE[f.format] && !RE[f.format].test(s)) {
        err({ email: 'Geçerli bir e-posta adresi yazın.', url: 'https:// ile başlayan geçerli bir adres yazın.', slug: 'Yalnızca küçük harf, rakam ve tire kullanın.', code: 'Yalnızca harf, rakam ve < > + . _ - kullanın.' }[f.format])
      }
      if (f.format === 'slug' && RESERVED_SLUGS.includes(s)) err('Bu adres sitenin başka bir sayfasına ait.')
      return s
    }
  }
}

/** Boş bir öğe üretir (panelde "ekle" düğmesi için) */
export function emptyValue(f) {
  switch (f.type) {
    case 'object': return Object.fromEntries(f.fields.map(sub => [sub.key, emptyValue(sub)]))
    case 'list': case 'checks': return []
    case 'number': return f.min ?? 0
    case 'select': return f.options[0].value
    case 'color': return '#00a86b'
    default: return ''
  }
}

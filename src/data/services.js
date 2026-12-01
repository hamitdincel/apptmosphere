// Hizmet sayfalarının içeriği. Her kayıt ayrı bir URL'de, kendi başlığı,
// açıklaması ve yapısal verisiyle (Service, BreadcrumbList, FAQPage) yayınlanır.
export const services = [
  {
    slug: 'ios-uygulama-gelistirme',
    name: 'iOS Uygulama Geliştirme',
    short: 'iOS geliştirme',
    metaTitle: 'iOS Uygulama Geliştirme | Swift ve SwiftUI | Apptmosphere',
    metaDescription: 'iPhone ve iPad için Swift ve SwiftUI ile native iOS uygulama geliştirme. Tasarımdan App Store yayınına uçtan uca hizmet. İlk görüşme ücretsiz.',
    h1: 'iOS uygulama geliştirme',
    lead: 'iPhone ve iPad için Swift ve SwiftUI ile hızlı, güvenli ve App Store kurallarına uygun native uygulamalar geliştiriyoruz.',
    highlights: [
      { value: 'Swift · SwiftUI', label: 'Native iOS teknolojileri' },
      { value: 'iPhone + iPad', label: 'Tüm ekran boyutları' },
      { value: 'App Store', label: 'Yayın süreci bizde' }
    ],
    sections: [
      {
        h2: 'Neden native iOS uygulaması?',
        paragraphs: [
          'Native iOS uygulamaları Apple\'ın kendi araçlarıyla yazıldığı için daha akıcı çalışır, daha az pil tüketir ve platformun yeni özelliklerine ilk günden erişir. Kullanıcılar iPhone\'larındaki diğer uygulamalardan alıştıkları hareketleri ve arayüz düzenini sizin uygulamanızda da bulur.',
          'Apptmosphere olarak iOS uygulamalarını Swift ve SwiftUI ile geliştiriyor, Apple\'ın Human Interface Guidelines kurallarına uygun arayüzler tasarlıyoruz. Bu, App Store incelemesinden sorunsuz geçmenin de en kısa yoludur.'
        ]
      },
      {
        h2: 'iOS tarafında neler geliştiriyoruz?',
        list: [
          'iPhone ve iPad için native uygulamalar',
          'Ana ekran ve kilit ekranı widget\'ları',
          'Push bildirimleri ve bildirim tercihleri',
          'Uygulama içi satın alma ve abonelik (StoreKit)',
          'Apple ile Giriş, Face ID ve Touch ID ile güvenli oturum',
          'Harita, konum, kamera ve sağlık verisi gibi cihaz özellikleri',
          'Mevcut sisteminizle konuşan API ve yönetim paneli entegrasyonu'
        ]
      },
      {
        h2: 'TestFlight\'tan App Store\'a yayın süreci',
        paragraphs: [
          'Geliştirme iki haftalık sprintlerle ilerler. Her sprint sonunda uygulamanın güncel sürümünü TestFlight üzerinden telefonunuza gönderiyoruz; böylece yayından önce gerçek cihazda deneyip geri bildirim verebilirsiniz.',
          'Uygulama hazır olduğunda App Store Connect kaydını, mağaza görsellerini, açıklama metinlerini ve gizlilik bildirimlerini hazırlayıp incelemeye gönderiyoruz. App Store optimizasyonu (ASO) ile uygulamanızın mağaza içi aramalarda bulunmasına da yardımcı oluyoruz.'
        ]
      }
    ],
    faqs: [
      {
        q: 'iOS uygulama geliştirmek ne kadar sürer?',
        a: 'Ortalama bir uygulama 10–16 haftada App Store\'da yayında olur: yaklaşık 1 hafta keşif, 2–3 hafta tasarım ve 6–12 hafta geliştirme. Kesin süre, uygulamanın kapsamına göre ilk görüşmeden sonra netleşir.'
      },
      {
        q: 'Apple geliştirici hesabı gerekli mi?',
        a: 'Evet. Uygulamanın sizin adınıza yayınlanması için yıllık ücretli Apple Developer Program üyeliği gerekir. Hesabın açılması ve ayarlanmasında size yardımcı oluyoruz.'
      },
      {
        q: 'Aynı uygulamanın Android sürümünü de yapıyor musunuz?',
        a: 'Evet. Aynı ekip Android sürümünü Kotlin ve Jetpack Compose ile geliştirir; iki uygulama aynı tasarım ve backend üzerinde çalışır.'
      },
      {
        q: 'Kaynak kod kime ait olur?',
        a: 'Kaynak kod ve uygulamanın tüm hakları size aittir. Proje sonunda kodun tamamını ve dokümantasyonu teslim ediyoruz.'
      }
    ]
  },
  {
    slug: 'android-uygulama-gelistirme',
    name: 'Android Uygulama Geliştirme',
    short: 'Android geliştirme',
    metaTitle: 'Android Uygulama Geliştirme | Kotlin ve Compose | Apptmosphere',
    metaDescription: 'Kotlin ve Jetpack Compose ile native Android uygulama geliştirme. Telefon, tablet ve katlanabilir cihazlara uyum, Google Play yayını ve bakım.',
    h1: 'Android uygulama geliştirme',
    lead: 'Kotlin ve Jetpack Compose ile her ekran boyutunda sorunsuz çalışan, modern ve native Android uygulamaları geliştiriyoruz.',
    highlights: [
      { value: 'Kotlin · Compose', label: 'Modern Android teknolojileri' },
      { value: 'Telefon + tablet', label: 'Farklı ekranlara tam uyum' },
      { value: 'Google Play', label: 'Yayın süreci bizde' }
    ],
    sections: [
      {
        h2: 'Neden native Android uygulaması?',
        paragraphs: [
          'Türkiye\'de akıllı telefon kullanıcılarının büyük bölümü Android kullanıyor ve bu cihazlar ekran boyutundan donanım gücüne kadar çok çeşitli. Native Android uygulaması, giriş seviyesindeki telefonlardan tabletlere kadar her cihazda hızlı ve tutarlı çalışır.',
          'Android uygulamalarını Google\'ın önerdiği Kotlin dili ve Jetpack Compose arayüz kütüphanesiyle geliştiriyor, Material Design ilkelerine uygun arayüzler tasarlıyoruz.'
        ]
      },
      {
        h2: 'Android tarafında neler geliştiriyoruz?',
        list: [
          'Telefon, tablet ve katlanabilir cihazlar için native uygulamalar',
          'Ana ekran widget\'ları',
          'Push bildirimleri (Firebase Cloud Messaging)',
          'Uygulama içi satın alma ve abonelik (Google Play Billing)',
          'Google ile giriş ve biyometrik doğrulama',
          'Harita, konum, kamera ve çevrimdışı çalışma',
          'Mevcut sisteminizle konuşan API ve yönetim paneli entegrasyonu'
        ]
      },
      {
        h2: 'Test sürümünden Google Play\'e yayın süreci',
        paragraphs: [
          'Geliştirme iki haftalık sprintlerle ilerler. Her sprint sonunda Google Play\'in dahili test kanalı üzerinden telefonunuza test sürümü gönderiyoruz.',
          'Yayın aşamasında Google Play Console kaydını, mağaza görsellerini, açıklama metinlerini ve veri güvenliği formunu hazırlıyor, uygulamayı incelemeye gönderiyoruz. Mağaza içi arama optimizasyonu (ASO) da sürecin bir parçası.'
        ]
      }
    ],
    faqs: [
      {
        q: 'Android uygulama geliştirmek ne kadar sürer?',
        a: 'Ortalama bir uygulama 10–16 haftada Google Play\'de yayında olur: yaklaşık 1 hafta keşif, 2–3 hafta tasarım ve 6–12 hafta geliştirme.'
      },
      {
        q: 'Google Play geliştirici hesabı gerekli mi?',
        a: 'Evet. Uygulamanın sizin adınıza yayınlanması için bir Google Play Console hesabı gerekir. Hesabın açılması ve doğrulanmasında size yardımcı oluyoruz.'
      },
      {
        q: 'Eski Android sürümlerini destekliyor musunuz?',
        a: 'Desteklenecek en düşük Android sürümünü hedef kitlenizin kullandığı cihazlara göre birlikte belirliyoruz; böylece kullanıcıların büyük çoğunluğuna ulaşırken bakım maliyetini makul tutuyoruz.'
      },
      {
        q: 'Aynı uygulamanın iOS sürümünü de yapıyor musunuz?',
        a: 'Evet. Aynı ekip iOS sürümünü Swift ve SwiftUI ile geliştirir; iki uygulama aynı tasarım ve backend üzerinde çalışır.'
      }
    ]
  },
  {
    slug: 'mobil-uygulama-tasarimi',
    name: 'Mobil Uygulama Tasarımı',
    short: 'Ürün tasarımı',
    metaTitle: 'Mobil Uygulama Tasarımı (UI/UX) | Figma Prototip | Apptmosphere',
    metaDescription: 'iOS ve Android için mobil uygulama arayüz (UI) ve kullanıcı deneyimi (UX) tasarımı. Kullanıcı akışları, wireframe ve Figma\'da tıklanabilir prototip.',
    h1: 'Mobil uygulama tasarımı (UI/UX)',
    lead: 'Kullanıcı akışlarından App Store\'a hazır arayüze kadar, kodlamaya başlamadan önce uygulamanızı Figma\'da tıklanabilir prototip olarak görmenizi sağlıyoruz.',
    highlights: [
      { value: 'UX + UI', label: 'Akıştan arayüze' },
      { value: 'Figma prototip', label: 'Kodlamadan önce deneyin' },
      { value: '2–3 hafta', label: 'Ortalama tasarım süresi' }
    ],
    sections: [
      {
        h2: 'İyi bir uygulama tasarımla başlar',
        paragraphs: [
          'Kullanıcıların bir uygulamayı silip silmeyeceğine ilk birkaç dakikada karar verdiğini biliyoruz. Bu yüzden tasarımda önce hedef kullanıcıyı ve onun uygulamada yapmak istediği işi anlıyor, ekranları bu işi en kısa yoldan yaptıracak şekilde kurguluyoruz.',
          'Tasarımı kodlamadan önce tamamlamak hem süreyi hem maliyeti düşürür: değişiklikler Figma\'da dakikalar sürer, kodda ise günler.'
        ]
      },
      {
        h2: 'Tasarım sürecinde neler teslim ediyoruz?',
        list: [
          'Hedef kullanıcı ve ilk sürüm kapsamı',
          'Kullanıcı akışları ve ekran haritası',
          'Wireframe (iskelet ekranlar)',
          'iOS Human Interface Guidelines ve Material Design ile uyumlu arayüz tasarımı',
          'Figma\'da tıklanabilir prototip',
          'Renk, yazı tipi ve bileşenlerden oluşan tasarım sistemi',
          'App Store ve Google Play mağaza görselleri'
        ]
      },
      {
        h2: 'Erişilebilir ve marka ile uyumlu',
        paragraphs: [
          'Yeterli renk kontrastı, büyütülebilir yazı boyutları ve ekran okuyucu desteğini tasarımın en başından düşünüyoruz. Arayüzü markanızın renkleri ve diliyle uyumlu hale getiriyor, iOS ve Android\'de her platformun kendi alışkanlıklarına saygı duyan tek bir tasarım dili kuruyoruz.'
        ]
      }
    ],
    faqs: [
      {
        q: 'Mobil uygulama tasarımı ne kadar sürer?',
        a: 'Tasarım aşaması ortalama 2–3 hafta sürer. Bu sürede akışlar, arayüz ve tıklanabilir prototip hazırlanır; kodlamaya onayınızdan sonra başlarız.'
      },
      {
        q: 'Tasarımı kodlamadan önce görebilir miyim?',
        a: 'Evet. Figma\'da hazırladığımız tıklanabilir prototipi telefonunuzda gerçek bir uygulama gibi deneyebilir, değişiklik isteyebilirsiniz.'
      },
      {
        q: 'Tasarım dosyaları kime ait olur?',
        a: 'Figma dosyaları, tasarım sistemi ve tüm görseller dahil uygulamanın bütün hakları size aittir.'
      }
    ]
  }
]

export const serviceBySlug = Object.fromEntries(services.map(s => [s.slug, s]))

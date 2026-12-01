<script setup>
defineProps({
  head: { type: Boolean, default: true },     // kendi sayfasında başlığı PageHero verir
  more: { type: Object, default: null }       // { to, label } — "tümünü gör" linki
})

const services = [
  { title: 'Ürün tasarımı', to: '/mobil-uygulama-tasarimi', text: 'Kullanıcı akışları, wireframe ve App Store\'a hazır arayüz tasarımı. Figma\'da tıklanabilir prototip.', icon: 'M4 5h16v10H4z M8 19h8 M12 15v4' },
  { title: 'iOS geliştirme', to: '/ios-uygulama-gelistirme', text: 'Swift ve SwiftUI ile native iPhone ve iPad uygulamaları. Widget, bildirim ve uygulama içi satın alma.', icon: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M11 18h2' },
  { title: 'Android geliştirme', to: '/android-uygulama-gelistirme', text: 'Kotlin ve Jetpack Compose ile modern Android uygulamaları. Farklı ekran boyutlarına tam uyum.', icon: 'M6 9h12v9a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z M8 9a4 4 0 0 1 8 0 M9 5L8 3 M15 5l1-2' },
  { title: 'Backend ve API', text: 'Node.js ile güvenli API, kullanıcı yönetimi, push bildirim ve yönetim paneli.', icon: 'M4 6h16v4H4z M4 14h16v4H4z M7 8h.01 M7 16h.01' },
  { title: 'Yayın ve mağaza', text: 'App Store ve Google Play gönderimi, mağaza görselleri, ASO ve inceleme süreci yönetimi.', icon: 'M12 3v12 M7 10l5 5 5-5 M5 21h14' },
  { title: 'Bakım ve büyüme', text: 'Yeni iOS ve Android sürümlerine uyum, hata takibi, analitik ve düzenli güncellemeler.', icon: 'M4 17l5-5 4 4 7-7 M14 9h6v6' }
]
</script>

<template>
  <section class="section">
    <div class="container">
      <div v-if="head" class="section-head">
        <h2>Mobil uygulama geliştirme hizmetlerimiz</h2>
        <p>Bir uygulamanın ihtiyacı olan her şey tek çatı altında. Fikir aşamasından mağazada yayına ve sonrasına kadar aynı ekip yanınızda.</p>
      </div>
      <div class="grid">
        <article v-for="s in services" :key="s.title" class="item">
          <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="s.icon" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <h3>{{ s.title }}</h3>
          <p>{{ s.text }}</p>
          <RouterLink v-if="s.to" :to="s.to" class="more">{{ s.title }} hakkında daha fazla bilgi <span aria-hidden="true">→</span></RouterLink>
        </article>
      </div>
      <p v-if="more" class="more-row"><RouterLink :to="more.to" class="more-link">{{ more.label }} <span aria-hidden="true">→</span></RouterLink></p>
    </div>
  </section>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; background: var(--line); border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; }
.item { background: var(--paper); padding: 32px 28px; display: flex; flex-direction: column; gap: 12px; }
.item svg { color: var(--acc); }
.item h3 { font-size: 22px; }
.item p { margin: 0; color: var(--muted); font-size: 16px; }
.more { margin-top: auto; padding-top: 4px; color: var(--acc-dark); font-weight: 600; font-size: 15px; text-decoration: none; }
.more:hover { text-decoration: underline; }
@media (max-width: 900px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .grid { grid-template-columns: minmax(0, 1fr); } .item { padding: 24px 20px; } }
</style>

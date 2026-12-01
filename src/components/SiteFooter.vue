<script setup>
import LogoMark from './LogoMark.vue'
import { useContent } from '../content.js'
const c = useContent()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer dark">
    <div class="container top">
      <div class="brand">
        <LogoMark :size="44" bg="#1a1d23" />
        <div>
          <strong>{{ c.site.name }}</strong>
          <p v-if="c.site.footerText">{{ c.site.footerText }}</p>
        </div>
      </div>
      <div class="cols">
        <div>
          <p class="h">{{ c.pages.hizmetler.name }}</p>
          <RouterLink to="/hizmetler">Tüm hizmetler</RouterLink>
          <RouterLink v-for="s in c.services" :key="s.slug" :to="'/' + s.slug">{{ s.name }}</RouterLink>
        </div>
        <div>
          <p class="h">Sayfalar</p>
          <RouterLink to="/">Ana sayfa</RouterLink>
          <RouterLink to="/projeler">{{ c.pages.projeler.name }}</RouterLink>
          <RouterLink to="/surec">{{ c.pages.surec.name }}</RouterLink>
          <RouterLink to="/sss">{{ c.pages.sss.name }}</RouterLink>
          <RouterLink to="/iletisim">{{ c.pages.iletisim.name }}</RouterLink>
        </div>
        <div>
          <p class="h">İletişim</p>
          <a :href="'mailto:' + c.site.email">{{ c.site.email }}</a>
          <a v-if="c.site.phone" :href="'tel:' + c.site.phone.replace(/[^+0-9]/g, '')">{{ c.site.phone }}</a>
          <span>{{ c.site.city }}, Türkiye</span>
        </div>
      </div>
    </div>
    <div class="container bottom">
      <span>© {{ year }} {{ c.site.name }}. Tüm hakları saklıdır.</span>
    </div>
  </footer>
</template>

<style scoped>
.footer { padding-top: 64px; }
.top { display: flex; justify-content: space-between; gap: 40px; flex-wrap: wrap; padding-bottom: 48px; }
.brand { display: flex; gap: 14px; align-items: flex-start; max-width: 340px; }
.brand strong { font-size: 20px; }
.brand p { margin: 4px 0 0; color: #8a91a0; font-size: 15px; }
.cols { display: flex; gap: clamp(40px, 8vw, 96px); flex-wrap: wrap; }
.cols div { display: grid; gap: 10px; align-content: start; }
.h { margin: 0 0 4px; font-size: 14px; line-height: 1.4; letter-spacing: 0; color: #8a91a0; font-weight: 600; }
.cols a, .cols span { color: #d5d9e0; text-decoration: none; font-size: 15px; overflow-wrap: anywhere; }
.cols a:hover { color: #fff; }
.bottom { border-top: 1px solid #23272f; padding-block: 24px; font-size: 14px; color: #8a91a0; }
</style>

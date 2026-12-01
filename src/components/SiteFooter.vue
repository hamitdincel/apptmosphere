<script setup>
import LogoMark from './LogoMark.vue'
import { services } from '../data/services.js'
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer dark">
    <div class="container top">
      <div class="brand">
        <LogoMark :size="44" bg="#1a1d23" />
        <div>
          <strong>Apptmosphere</strong>
          <p>İstanbul merkezli, iOS ve Android için mobil uygulama geliştirme stüdyosu.</p>
        </div>
      </div>
      <div class="cols">
        <div>
          <p class="h">Hizmetler</p>
          <RouterLink to="/hizmetler">Tüm hizmetler</RouterLink>
          <RouterLink v-for="s in services" :key="s.slug" :to="'/' + s.slug">{{ s.name }}</RouterLink>
        </div>
        <div>
          <p class="h">Sayfalar</p>
          <RouterLink to="/">Ana sayfa</RouterLink>
          <RouterLink to="/projeler">Projeler</RouterLink>
          <RouterLink to="/surec">Süreç</RouterLink>
          <RouterLink to="/sss">Sık sorulan sorular</RouterLink>
          <RouterLink to="/iletisim">İletişim</RouterLink>
        </div>
        <div>
          <p class="h">İletişim</p>
          <a href="mailto:hello@apptmosphere.com">hello@apptmosphere.com</a>
          <span>İstanbul, Türkiye</span>
        </div>
      </div>
    </div>
    <div class="container bottom">
      <span>© {{ year }} Apptmosphere. Tüm hakları saklıdır.</span>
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

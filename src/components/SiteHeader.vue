<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import LogoMark from './LogoMark.vue'
import { useContent } from '../content.js'

const c = useContent()

// Menü yazıları kısa tutulur; sayfa adları panelden değişir ama "SSS" kısaltması korunur
const links = [
  { to: '/hizmetler', key: 'hizmetler' },
  { to: '/projeler', key: 'projeler' },
  { to: '/surec', key: 'surec' },
  { to: '/sss', key: 'sss', short: 'SSS' },
  { to: '/iletisim', key: 'iletisim' }
]
const open = ref(false)
const scrolled = ref(false)
const onScroll = () => { scrolled.value = window.scrollY > 8 }
onMounted(() => { onScroll(); window.addEventListener('scroll', onScroll, { passive: true }) })
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <header class="header" :class="{ scrolled }">
    <div class="container bar">
      <RouterLink to="/" class="brand" :aria-label="c.site.name + ' ana sayfa'">
        <LogoMark :size="34" bg="#0f1115" />
        <span>{{ c.site.name }}</span>
      </RouterLink>
      <button class="menu-btn" :aria-expanded="open" aria-controls="nav" @click="open = !open">
        <span class="sr">Menü</span>
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path v-if="!open" d="M3 7h18M3 12h18M3 17h18" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          <path v-else d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>
      <nav id="nav" class="nav" :class="{ open }">
        <RouterLink v-for="l in links" :key="l.key" :to="l.to" @click="open = false">{{ l.short || c.pages[l.key].name }}</RouterLink>
        <RouterLink to="/iletisim" class="btn btn-primary" @click="open = false">Proje başlat</RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header { position: sticky; top: 0; z-index: 20; background: rgba(15,17,21,.92); backdrop-filter: blur(10px); color: #fff; border-bottom: 1px solid transparent; transition: border-color .2s; }
.header.scrolled { border-bottom-color: #23272f; }
.bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 72px; }
.brand { display: flex; align-items: center; gap: 10px; text-decoration: none; font-weight: 700; font-size: 19px; letter-spacing: -.01em; }
.nav { display: flex; align-items: center; gap: 24px; }
.nav a:not(.btn) { text-decoration: none; color: #c9ced8; font-weight: 500; }
.nav a:not(.btn):hover, .nav a.router-link-active:not(.btn) { color: #fff; }
.nav a.router-link-active:not(.btn) { box-shadow: inset 0 -2px 0 var(--acc); }
.nav .btn { min-height: 42px; }
.menu-btn { display: none; background: none; border: 0; color: #fff; width: 44px; height: 44px; align-items: center; justify-content: center; cursor: pointer; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
@media (max-width: 900px) {
  .menu-btn { display: inline-flex; }
  .nav { position: absolute; top: 72px; left: 0; right: 0; flex-direction: column; align-items: stretch; gap: 4px; padding: 12px max(5vw,16px) 20px; background: #0f1115; border-bottom: 1px solid #23272f; display: none; }
  .nav.open { display: flex; }
  .nav a:not(.btn) { padding: 12px 0; font-size: 18px; }
  .nav a.router-link-active:not(.btn) { box-shadow: none; color: var(--acc); }
  .nav .btn { margin-top: 8px; }
}
</style>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { SECTIONS } from '../../shared/schema.js'
import { state, api, refreshMe, loadContent } from './api.js'
import LoginView from './LoginView.vue'
import SectionEditor from './SectionEditor.vue'
import MessagesView from './MessagesView.vue'
import AccountView from './AccountView.vue'

// Adres: /yonetim#/bolum/home, #/mesajlar, #/hesap
const route = ref(location.hash || '#/bolum/home')
const dirty = ref(false)
const menuOpen = ref(false)
const loadError = ref('')

window.addEventListener('hashchange', () => {
  if (dirty.value && route.value !== location.hash) {
    if (!confirm('Kaydedilmemiş değişiklikler var. Sayfadan çıkılsın mı?')) {
      history.replaceState(null, '', route.value)
      return
    }
  }
  route.value = location.hash || '#/bolum/home'
  menuOpen.value = false
  window.scrollTo(0, 0)
})

const view = computed(() => {
  const m = route.value.match(/^#\/bolum\/([a-z]+)$/)
  if (m && SECTIONS.some(s => s.key === m[1])) return { type: 'section', key: m[1] }
  if (route.value === '#/mesajlar') return { type: 'messages' }
  if (route.value === '#/hesap') return { type: 'account' }
  return { type: 'section', key: 'home' }
})

const GROUPS = [
  { title: 'Sayfalar', keys: ['home', 'pages', 'services'] },
  { title: 'Bölümler', keys: ['cards', 'projects', 'steps', 'faqs', 'cta', 'contact'] },
  { title: 'Ayarlar', keys: ['site'] }
]
const sectionLabel = key => SECTIONS.find(s => s.key === key).label

async function init() {
  loadError.value = ''
  try {
    await loadContent()
  } catch (err) {
    loadError.value = err.message
  }
}
onMounted(refreshMe)
watch(() => state.user, u => { if (u && !state.content) init() })

async function logout() {
  if (dirty.value && !confirm('Kaydedilmemiş değişiklikler var. Yine de çıkılsın mı?')) return
  await api('POST', '/logout').catch(() => {})
  state.user = null
  state.content = null
}
</script>

<template>
  <div v-if="!state.checked" class="center">Yükleniyor…</div>
  <LoginView v-else-if="!state.user" />

  <div v-else class="layout">
    <button class="btn menu-toggle" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">☰ Menü</button>
    <aside class="side" :class="{ open: menuOpen }">
      <a class="brand" href="#/bolum/home"><img src="/favicon.svg" width="28" height="28" alt="" /> Yönetim</a>
      <template v-for="g in GROUPS" :key="g.title">
        <div class="group">{{ g.title }}</div>
        <a v-for="k in g.keys" :key="k" class="item" :class="{ active: view.type === 'section' && view.key === k }" :href="`#/bolum/${k}`">{{ sectionLabel(k) }}</a>
      </template>
      <div class="group">Gelen kutusu</div>
      <a class="item" :class="{ active: view.type === 'messages' }" href="#/mesajlar">
        Mesajlar <span v-if="state.user.unread" class="badge">{{ state.user.unread }}</span>
      </a>
      <a class="item" :class="{ active: view.type === 'account' }" href="#/hesap">Hesap</a>
      <div class="foot">
        <a href="/" target="_blank" rel="noopener">Siteyi aç ↗</a>
        <span>{{ state.user.username }} · <a href="#" @click.prevent="logout">Çıkış</a></span>
      </div>
    </aside>

    <main class="main">
      <p v-if="loadError" class="alert alert-error">{{ loadError }} <button class="btn btn-sm" @click="init">Tekrar dene</button></p>
      <div v-else-if="!state.content" class="center">Yükleniyor…</div>
      <template v-else>
        <SectionEditor v-if="view.type === 'section'" :key="view.key" :section-key="view.key" @dirty="dirty = $event" />
        <MessagesView v-else-if="view.type === 'messages'" />
        <AccountView v-else-if="view.type === 'account'" />
      </template>
    </main>
  </div>
</template>

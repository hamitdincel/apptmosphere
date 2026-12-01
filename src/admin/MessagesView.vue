<script setup>
import { ref, onMounted, computed } from 'vue'
import { api, state } from './api.js'

const messages = ref([])
const loading = ref(true)
const error = ref('')
const openId = ref(null)
const filter = ref('tumu')

const budgetLabel = v => (state.content?.contact.budgets.find(b => b.value === v) || {}).label || v
const fmt = s => new Date(s.endsWith('Z') ? s : s + 'Z').toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })
const shown = computed(() => (filter.value === 'okunmamis' ? messages.value.filter(m => !m.is_read) : messages.value))

async function load() {
  loading.value = true
  error.value = ''
  try {
    messages.value = await api('GET', '/messages')
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
onMounted(load)

function syncUnread() {
  if (state.user) state.user.unread = messages.value.filter(m => !m.is_read).length
}

async function toggleOpen(m) {
  openId.value = openId.value === m.id ? null : m.id
  if (openId.value === m.id && !m.is_read) await setRead(m, true)
}
async function setRead(m, read) {
  await api('PATCH', `/messages/${m.id}`, { is_read: read })
  m.is_read = read ? 1 : 0
  syncUnread()
}
async function remove(m) {
  if (!confirm(`${m.name} adlı kişinin mesajı kalıcı olarak silinsin mi?`)) return
  await api('DELETE', `/messages/${m.id}`)
  messages.value = messages.value.filter(x => x.id !== m.id)
  syncUnread()
}
const replyHref = m => `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Re: Proje talebiniz')}`
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1>Gelen mesajlar</h1>
        <p>İletişim formundan gönderilen mesajlar. Açtığınız mesaj okundu olarak işaretlenir.</p>
      </div>
      <div class="actions">
        <select v-model="filter" aria-label="Filtre" style="width: auto">
          <option value="tumu">Tümü ({{ messages.length }})</option>
          <option value="okunmamis">Okunmamış ({{ messages.filter(m => !m.is_read).length }})</option>
        </select>
        <button class="btn btn-sm" @click="load">Yenile</button>
      </div>
    </div>

    <p v-if="error" class="alert alert-error">{{ error }}</p>
    <div v-else-if="loading" class="center">Yükleniyor…</div>
    <div v-else-if="!shown.length" class="card center" style="min-height: 200px">Mesaj yok.</div>

    <div v-else class="msgs">
      <article v-for="m in shown" :key="m.id" class="msg" :class="{ unread: !m.is_read }">
        <button class="head" :aria-expanded="openId === m.id" @click="toggleOpen(m)">
          <span class="who">{{ m.name }} · {{ m.email }}</span>
          <span class="date">{{ fmt(m.created_at) }}</span>
          <span v-if="openId !== m.id" class="excerpt">{{ m.message }}</span>
        </button>
        <div v-if="openId === m.id" class="full">
          <dl>
            <dt>Ad</dt><dd>{{ m.name }}</dd>
            <dt>E-posta</dt><dd><a :href="'mailto:' + m.email">{{ m.email }}</a></dd>
            <dt>Bütçe</dt><dd>{{ budgetLabel(m.budget) }}</dd>
            <dt>Tarih</dt><dd>{{ fmt(m.created_at) }}</dd>
          </dl>
          <div class="text">{{ m.message }}</div>
          <div class="tools">
            <a class="btn btn-sm btn-primary" :href="replyHref(m)">E-postayla yanıtla</a>
            <button class="btn btn-sm" @click="setRead(m, !m.is_read)">{{ m.is_read ? 'Okunmadı yap' : 'Okundu yap' }}</button>
            <button class="btn btn-sm btn-danger" @click="remove(m)">Sil</button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

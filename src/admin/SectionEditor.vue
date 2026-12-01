<script setup>
import { computed, reactive, ref, watch, nextTick, onBeforeUnmount } from 'vue'
import { SECTIONS, validate, PAGE_PATHS } from '../../shared/schema.js'
import FieldEditor from './FieldEditor.vue'
import { api, state } from './api.js'

const props = defineProps({ sectionKey: { type: String, required: true } })
const emit = defineEmits(['dirty'])

const section = computed(() => SECTIONS.find(s => s.key === props.sectionKey))
// Liste bölümleri { root: [...] } içine sarılır; FieldEditor her zaman bir kapsayıcıya yazar
const draft = reactive({ root: null })
const saved = ref('')
const errors = ref({})
const saving = ref(false)
const message = ref('')
const toast = ref('')
let toastTimer
// Reaktif nesneler structuredClone ile kopyalanamaz; içerik zaten saf JSON
const clone = v => JSON.parse(JSON.stringify(v))

function reset() {
  draft.root = clone(state.content[props.sectionKey])
  saved.value = JSON.stringify(draft.root)
  errors.value = {}
  message.value = ''
}
watch(() => props.sectionKey, reset, { immediate: true })

const dirty = computed(() => JSON.stringify(draft.root) !== saved.value)
watch(dirty, d => emit('dirty', d), { immediate: true })

function onBeforeUnload(e) { if (dirty.value) { e.preventDefault(); e.returnValue = '' } }
window.addEventListener('beforeunload', onBeforeUnload)
onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload))

function toMap(list) {
  const m = {}
  for (const e of list) if (!m[e.path]) m[e.path] = e.message
  return m
}

async function save() {
  message.value = ''
  // Önce tarayıcıda doğrula (sunucu da aynı kurallarla tekrar doğrular)
  const local = validate(section.value.schema, draft.root)
  if (local.errors.length) {
    errors.value = toMap(local.errors)
    message.value = `${local.errors.length} alanda düzeltme gerekiyor.`
    await nextTick()
    document.querySelector('.invalid, .has-error, .error')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  saving.value = true
  try {
    const res = await api('PUT', `/content/${props.sectionKey}`, { value: draft.root })
    state.content = res.content
    draft.root = clone(res.value)
    saved.value = JSON.stringify(draft.root)
    errors.value = {}
    clearTimeout(toastTimer)
    toast.value = 'Kaydedildi, sitede yayında.'
    toastTimer = setTimeout(() => (toast.value = ''), 4000)
  } catch (err) {
    if (err.data?.errors) {
      errors.value = toMap(err.data.errors)
      message.value = `${err.data.errors.length} alanda düzeltme gerekiyor.`
    } else {
      message.value = err.message
    }
  } finally {
    saving.value = false
  }
}

function discard() {
  if (confirm('Kaydedilmemiş değişiklikler silinsin mi?')) reset()
}

// "Sitede gör" bağlantısı
const previewUrl = computed(() => {
  switch (props.sectionKey) {
    case 'home': case 'cards': return '/'
    case 'projects': return PAGE_PATHS.projeler
    case 'steps': return PAGE_PATHS.surec
    case 'faqs': return PAGE_PATHS.sss
    case 'contact': return PAGE_PATHS.iletisim
    case 'services': return state.content.services[0] ? '/' + state.content.services[0].slug : PAGE_PATHS.hizmetler
    case 'pages': return PAGE_PATHS.hizmetler
    default: return '/'
  }
})
</script>

<template>
  <div v-if="section">
    <div class="page-head">
      <div>
        <h1>{{ section.label }}</h1>
        <p v-if="section.help">{{ section.help }}</p>
      </div>
      <div class="actions">
        <a class="btn btn-sm" :href="previewUrl" target="_blank" rel="noopener">Sitede gör ↗</a>
      </div>
    </div>

    <form class="card" novalidate @submit.prevent="save">
      <FieldEditor :field="section.schema" :container="draft" k="root" path="" :errors="errors" />
      <button type="submit" hidden></button>
    </form>

    <div class="savebar">
      <span class="status" :class="{ dirty: dirty && !message, err: message }">
        {{ message || (dirty ? 'Kaydedilmemiş değişiklikler var' : 'Tüm değişiklikler kaydedildi') }}
      </span>
      <div style="display: flex; gap: 8px">
        <button v-if="dirty" type="button" class="btn" :disabled="saving" @click="discard">Vazgeç</button>
        <button type="button" class="btn btn-primary" :disabled="!dirty || saving" @click="save">{{ saving ? 'Kaydediliyor…' : 'Kaydet' }}</button>
      </div>
    </div>

    <div v-if="toast" class="toast" role="status">
      {{ toast }} <a :href="previewUrl" target="_blank" rel="noopener">Görüntüle ↗</a>
    </div>
  </div>
</template>

<script setup>
// Şemadaki bir alanı forma çevirir. Nesne ve listelerde kendini tekrar çağırır.
// Değer, üst nesnenin (container) ilgili anahtarına doğrudan yazılır.
import { computed, ref } from 'vue'
import { emptyValue, ICONS } from '../../shared/schema.js'
import { api, state } from './api.js'

defineOptions({ name: 'FieldEditor' })

const props = defineProps({
  field: { type: Object, required: true },
  container: { type: [Object, Array], required: true },
  k: { type: [String, Number], required: true },
  path: { type: String, default: '' },
  errors: { type: Object, default: () => ({}) },   // { yol: mesaj }
  nested: { type: Boolean, default: false }
})

const f = computed(() => props.field)
const value = computed({
  get: () => props.container[props.k],
  set: v => { props.container[props.k] = v }
})
const error = computed(() => props.errors[props.path])
const id = computed(() => 'f-' + (props.path || 'root').replace(/[^a-zA-Z0-9]/g, '-'))
const childPath = key => (props.path ? `${props.path}.${key}` : key)
const itemPath = i => `${props.path}[${i}]`
const hasErrorUnder = p => Object.keys(props.errors).some(e => e === p || e.startsWith(p + '.') || e.startsWith(p + '['))

// --- Liste işlemleri ---
const open = ref(new Set())
const isPrimitiveList = computed(() => f.value.type === 'list' && f.value.of.type !== 'object')
function add() {
  value.value.push(emptyValue(f.value.of))
  if (!isPrimitiveList.value) open.value = new Set([...open.value, value.value.length - 1])
}
function remove(i) {
  const item = value.value[i]
  const label = itemTitle(item, i)
  if (typeof item === 'object' && !confirm(`"${label}" silinsin mi?`)) return
  value.value.splice(i, 1)
  open.value = new Set([...open.value].filter(x => x !== i).map(x => (x > i ? x - 1 : x)))
}
function move(i, d) {
  const j = i + d
  if (j < 0 || j >= value.value.length) return
  const arr = value.value
  ;[arr[i], arr[j]] = [arr[j], arr[i]]
  const s = new Set(open.value)
  const oi = s.has(i), oj = s.has(j)
  s.delete(i); s.delete(j)
  if (oi) s.add(j)
  if (oj) s.add(i)
  open.value = s
}
function toggle(i) {
  const s = new Set(open.value)
  s.has(i) ? s.delete(i) : s.add(i)
  open.value = s
}
function itemTitle(item, i) {
  const t = f.value.itemTitle && item && item[f.value.itemTitle]
  return t || `${i + 1}. öğe`
}

// --- Görsel yükleme ---
const uploading = ref(false)
const uploadError = ref('')
async function upload(e) {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  uploadError.value = ''
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) { uploadError.value = 'PNG, JPG veya WebP seçin.'; return }
  if (file.size > 3 * 1024 * 1024) { uploadError.value = 'Dosya 3 MB\'tan büyük.'; return }
  uploading.value = true
  try {
    const { url } = await api('POST', '/upload', file, { raw: true, type: file.type })
    value.value = url
  } catch (err) {
    uploadError.value = err.message
  } finally {
    uploading.value = false
  }
}

// --- Hizmet sayfası seçimi ---
const serviceOptions = computed(() => (state.content?.services || []).map(s => ({ value: '/' + s.slug, label: `${s.name} (/${s.slug})` })))
const iconPath = computed(() => (ICONS[value.value] || {}).d)
const len = computed(() => (typeof value.value === 'string' ? value.value.length : 0))
</script>

<template>
  <!-- Nesne: alt alanlar -->
  <div v-if="f.type === 'object'" class="object" :class="{ nested }">
    <div v-if="f.label && nested" class="group-title">{{ f.label }}</div>
    <FieldEditor
      v-for="sub in f.fields" :key="sub.key"
      :field="sub" :container="value" :k="sub.key" :path="childPath(sub.key)" :errors="errors"
      :nested="sub.type === 'object'"
    />
  </div>

  <!-- Liste -->
  <div v-else-if="f.type === 'list'" class="field">
    <div v-if="f.label && path" class="label">
      <span>{{ f.label }}</span>
      <span class="count">{{ value.length }} / {{ f.max }}</span>
    </div>
    <p v-if="f.help && path" class="help">{{ f.help }}</p>
    <p v-if="error" class="error">{{ error }}</p>

    <div class="list">
      <div v-if="!value.length" class="list-empty">Henüz öğe yok.</div>

      <!-- Basit liste (metin) -->
      <template v-if="isPrimitiveList">
        <div v-for="(item, i) in value" :key="i" class="list-row" :class="{ invalid: errors[itemPath(i)] }">
          <div class="field">
            <textarea v-if="f.of.type === 'textarea'" v-model="value[i]" rows="3" :aria-label="`${f.label} ${i + 1}`"></textarea>
            <input v-else v-model="value[i]" type="text" :placeholder="f.of.placeholder" :aria-label="`${f.label} ${i + 1}`" />
            <p v-if="errors[itemPath(i)]" class="error">{{ errors[itemPath(i)] }}</p>
          </div>
          <div class="tools">
            <button type="button" class="btn btn-icon" :disabled="i === 0" title="Yukarı taşı" aria-label="Yukarı taşı" @click="move(i, -1)">↑</button>
            <button type="button" class="btn btn-icon" :disabled="i === value.length - 1" title="Aşağı taşı" aria-label="Aşağı taşı" @click="move(i, 1)">↓</button>
            <button type="button" class="btn btn-icon btn-danger" title="Sil" aria-label="Sil" @click="remove(i)">×</button>
          </div>
        </div>
      </template>

      <!-- Nesne listesi: açılır kapanır kartlar -->
      <template v-else>
        <div v-for="(item, i) in value" :key="i" class="list-item" :class="{ 'has-error': hasErrorUnder(itemPath(i)) }">
          <header>
            <button type="button" class="title" :aria-expanded="open.has(i)" @click="toggle(i)">
              <span class="n">{{ open.has(i) ? '▾' : '▸' }}</span>{{ itemTitle(item, i) }}
            </button>
            <div class="tools">
              <button type="button" class="btn btn-icon" :disabled="i === 0" title="Yukarı taşı" aria-label="Yukarı taşı" @click="move(i, -1)">↑</button>
              <button type="button" class="btn btn-icon" :disabled="i === value.length - 1" title="Aşağı taşı" aria-label="Aşağı taşı" @click="move(i, 1)">↓</button>
              <button type="button" class="btn btn-icon btn-danger" title="Sil" aria-label="Sil" @click="remove(i)">×</button>
            </div>
          </header>
          <div v-if="open.has(i) || hasErrorUnder(itemPath(i))" class="body">
            <FieldEditor :field="f.of" :container="value" :k="i" :path="itemPath(i)" :errors="errors" />
          </div>
        </div>
      </template>
    </div>
    <div>
      <button type="button" class="btn btn-sm" :disabled="value.length >= f.max" @click="add">+ {{ f.addLabel || 'Ekle' }}</button>
    </div>
  </div>

  <!-- Tekil alanlar -->
  <div v-else class="field" :class="{ invalid: error }">
    <label :for="id">
      <span>{{ f.label }}<span v-if="f.required" class="req" aria-hidden="true">*</span></span>
      <span v-if="f.max && (f.type === 'text' || f.type === 'textarea')" class="count" :class="{ over: len > f.max }">{{ len }} / {{ f.max }}</span>
    </label>

    <textarea v-if="f.type === 'textarea'" :id="id" v-model="value" :rows="f.max > 500 ? 5 : 3" :placeholder="f.placeholder"></textarea>

    <input v-else-if="f.type === 'number'" :id="id" v-model.number="value" type="number" :min="f.min" :max="f.max" style="max-width: 140px" />

    <select v-else-if="f.type === 'select'" :id="id" v-model="value">
      <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>

    <select v-else-if="f.type === 'servicelink'" :id="id" v-model="value">
      <option value="">Bağlantı yok</option>
      <option v-for="o in serviceOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>

    <div v-else-if="f.type === 'checks'" class="checks" :id="id">
      <label v-for="o in f.options" :key="o">
        <input v-model="value" type="checkbox" :value="o" /> {{ o }}
      </label>
    </div>

    <div v-else-if="f.type === 'color'" class="color">
      <input v-model="value" type="color" :aria-label="f.label" />
      <input :id="id" v-model="value" type="text" maxlength="7" />
    </div>

    <div v-else-if="f.type === 'image'" class="image-field">
      <div class="preview">
        <img v-if="value" :src="value" alt="" />
        <span v-else>Görsel yok</span>
      </div>
      <div class="buttons">
        <label class="btn btn-sm" :for="id">{{ uploading ? 'Yükleniyor…' : (value ? 'Değiştir' : 'Görsel yükle') }}</label>
        <input :id="id" type="file" accept="image/png,image/jpeg,image/webp" hidden :disabled="uploading" @change="upload" />
        <button v-if="value" type="button" class="btn btn-sm btn-danger" @click="value = ''">Kaldır</button>
        <p v-if="uploadError" class="error">{{ uploadError }}</p>
      </div>
    </div>

    <input v-else :id="id" v-model="value" :type="f.format === 'email' ? 'email' : f.format === 'url' ? 'url' : 'text'" :placeholder="f.placeholder" />

    <div v-if="f.type === 'select' && iconPath" style="color: var(--acc)">
      <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path :d="iconPath" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" /></svg>
    </div>
    <p v-if="f.help" class="help">{{ f.help }}</p>
    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

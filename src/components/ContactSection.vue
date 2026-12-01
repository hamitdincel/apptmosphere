<script setup>
import { reactive, ref } from 'vue'
import { site } from '../data/site.js'

defineProps({ head: { type: Boolean, default: true } })

const budgets = [
  { value: '<50k', label: '50.000 ₺ altı' },
  { value: '50-150k', label: '50.000 – 150.000 ₺' },
  { value: '150-300k', label: '150.000 – 300.000 ₺' },
  { value: '300k+', label: '300.000 ₺ üzeri' },
  { value: 'belirsiz', label: 'Henüz bilmiyorum' }
]

const empty = () => ({ name: '', email: '', budget: 'belirsiz', message: '', website: '' })
const form = reactive(empty())
const errors = ref({})
const status = ref('idle') // idle | sending | sent | error
const serverError = ref('')

async function submit() {
  status.value = 'sending'
  errors.value = {}
  serverError.value = ''
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok) {
      status.value = 'sent'
      Object.assign(form, empty())
      return
    }
    if (data.errors) errors.value = data.errors
    serverError.value = data.error || ''
    status.value = 'error'
  } catch {
    serverError.value = 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.'
    status.value = 'error'
  }
}
</script>

<template>
  <section class="section">
    <div class="container grid">
      <div class="intro">
        <div v-if="head" class="section-head">
          <h2>Aklınızdaki uygulamayı anlatın, ücretsiz teklif alın.</h2>
          <p>Bir iş günü içinde dönüş yapıyoruz. İlk görüşme ve kapsam önerisi ücretsiz.</p>
        </div>
        <ul class="points">
          <li>Gizlilik sözleşmesi imzalamaya hazırız</li>
          <li>Kaynak kod ve tüm haklar size ait</li>
          <li>Sabit fiyat ya da sprint bazlı çalışma</li>
        </ul>
        <address class="direct">
          <span>Doğrudan yazın</span>
          <a :href="'mailto:' + site.email">{{ site.email }}</a>
          <span>{{ site.city }}, Türkiye</span>
        </address>
      </div>

      <div class="panel">
        <div v-if="status === 'sent'" class="done" role="status">
          <h3>Teşekkürler, mesajınız alındı.</h3>
          <p>En kısa sürede e-posta ile size dönüş yapacağız.</p>
          <button class="btn btn-primary" @click="status = 'idle'">Yeni mesaj yaz</button>
        </div>

        <form v-else novalidate @submit.prevent="submit">
          <div class="field">
            <label for="name">Adınız</label>
            <input id="name" v-model="form.name" autocomplete="name" :aria-invalid="!!errors.name" />
            <small v-if="errors.name" class="err">{{ errors.name }}</small>
          </div>
          <div class="field">
            <label for="email">E-posta</label>
            <input id="email" v-model="form.email" type="email" autocomplete="email" :aria-invalid="!!errors.email" />
            <small v-if="errors.email" class="err">{{ errors.email }}</small>
          </div>
          <div class="field">
            <label for="budget">Tahmini bütçe</label>
            <select id="budget" v-model="form.budget">
              <option v-for="b in budgets" :key="b.value" :value="b.value">{{ b.label }}</option>
            </select>
          </div>
          <div class="field">
            <label for="message">Projeniz</label>
            <textarea id="message" v-model="form.message" rows="5" placeholder="Uygulama ne yapacak, kimler kullanacak, bir son tarih var mı?" :aria-invalid="!!errors.message"></textarea>
            <small v-if="errors.message" class="err">{{ errors.message }}</small>
          </div>
          <div class="hp" aria-hidden="true">
            <label for="website">Web sitesi</label>
            <input id="website" v-model="form.website" tabindex="-1" autocomplete="off" />
          </div>
          <p v-if="serverError" class="err" role="alert">{{ serverError }}</p>
          <button class="btn btn-primary submit" :disabled="status === 'sending'">
            {{ status === 'sending' ? 'Gönderiliyor…' : 'Gönder' }}
          </button>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: .9fr 1.1fr; gap: clamp(32px, 6vw, 80px); align-items: start; }
.points { list-style: none; padding: 0; margin: 0; display: grid; gap: 14px; }
.points li { display: flex; gap: 12px; align-items: center; font-weight: 500; }
.points li::before { content: ''; width: 20px; height: 20px; flex: none; border-radius: 50%; background: var(--acc) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M6 10.5l2.5 2.5L14 7.5' stroke='white' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") center / 100% no-repeat; }
.direct { font-style: normal; display: grid; gap: 4px; margin-top: 36px; padding-top: 24px; border-top: 1px solid var(--line); }
.direct span:first-child { font-size: 14px; color: var(--muted); font-weight: 600; }
.direct a { font-weight: 600; font-size: 18px; color: var(--acc-dark); overflow-wrap: anywhere; }
.panel { background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius); padding: clamp(20px, 4vw, 36px); }
form { display: grid; gap: 18px; }
.field { display: grid; gap: 6px; }
label { font-weight: 600; font-size: 15px; }
input, select, textarea { font: 16px 'Inter Tight', system-ui, sans-serif; padding: 12px 14px; border: 1px solid #cfd3da; border-radius: 10px; background: #fff; color: var(--ink); width: 100%; }
textarea { resize: vertical; min-height: 130px; }
[aria-invalid='true'] { border-color: #c0392b; }
.err { color: #c0392b; font-size: 14px; margin: 0; }
.hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }
.submit { justify-self: start; min-width: 160px; }
.done { display: grid; gap: 12px; justify-items: start; }
.done h3 { font-size: 26px; }
.done p { margin: 0 0 8px; color: var(--muted); }
@media (max-width: 860px) { .grid { grid-template-columns: minmax(0, 1fr); } .submit { justify-self: stretch; } }
</style>

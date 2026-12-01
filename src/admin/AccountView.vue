<script setup>
import { ref } from 'vue'
import { api, state } from './api.js'

const current = ref('')
const next = ref('')
const again = ref('')
const errors = ref({})
const done = ref(false)
const busy = ref(false)

async function submit() {
  errors.value = {}
  done.value = false
  if (next.value !== again.value) { errors.value = { again: 'Şifreler aynı değil.' }; return }
  busy.value = true
  try {
    await api('POST', '/password', { current: current.value, next: next.value })
    current.value = next.value = again.value = ''
    done.value = true
  } catch (err) {
    errors.value = err.data?.errors || { form: err.message }
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-head">
      <div>
        <h1>Hesap</h1>
        <p>Giriş yapan kullanıcı: <strong>{{ state.user.username }}</strong></p>
      </div>
    </div>
    <form class="card stack" style="max-width: 460px" @submit.prevent="submit">
      <h2 style="font-size: 17px">Şifre değiştir</h2>
      <div class="field" :class="{ invalid: errors.current }">
        <label for="c">Mevcut şifre</label>
        <input id="c" v-model="current" type="password" autocomplete="current-password" required />
        <p v-if="errors.current" class="error">{{ errors.current }}</p>
      </div>
      <div class="field" :class="{ invalid: errors.next }">
        <label for="n">Yeni şifre</label>
        <input id="n" v-model="next" type="password" autocomplete="new-password" minlength="10" required />
        <p class="help">En az 10 karakter. Değiştirince diğer cihazlardaki oturumlar kapanır.</p>
        <p v-if="errors.next" class="error">{{ errors.next }}</p>
      </div>
      <div class="field" :class="{ invalid: errors.again }">
        <label for="a">Yeni şifre (tekrar)</label>
        <input id="a" v-model="again" type="password" autocomplete="new-password" required />
        <p v-if="errors.again" class="error">{{ errors.again }}</p>
      </div>
      <p v-if="errors.form" class="alert alert-error">{{ errors.form }}</p>
      <p v-if="done" class="alert alert-info" role="status">Şifre değiştirildi.</p>
      <div><button class="btn btn-primary" :disabled="busy">Şifreyi değiştir</button></div>
    </form>
  </div>
</template>

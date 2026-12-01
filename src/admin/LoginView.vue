<script setup>
import { ref } from 'vue'
import { api, refreshMe } from './api.js'

const username = ref('')
const password = ref('')
const error = ref('')
const busy = ref(false)

async function submit() {
  error.value = ''
  busy.value = true
  try {
    await api('POST', '/login', { username: username.value, password: password.value })
    password.value = ''
    await refreshMe()
  } catch (err) {
    error.value = err.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="login-wrap">
    <form class="login" @submit.prevent="submit">
      <div class="brand">
        <img src="/favicon.svg" width="32" height="32" alt="" /> Apptmosphere
      </div>
      <h1>Yönetim paneli</h1>
      <p class="muted">Devam etmek için giriş yapın.</p>
      <div class="field">
        <label for="u">Kullanıcı adı</label>
        <input id="u" v-model="username" type="text" autocomplete="username" autocapitalize="off" required />
      </div>
      <div class="field">
        <label for="p">Şifre</label>
        <input id="p" v-model="password" type="password" autocomplete="current-password" required />
      </div>
      <p v-if="error" class="alert alert-error" role="alert">{{ error }}</p>
      <button class="btn btn-primary" :disabled="busy || !username || !password">{{ busy ? 'Giriş yapılıyor…' : 'Giriş yap' }}</button>
    </form>
  </div>
</template>

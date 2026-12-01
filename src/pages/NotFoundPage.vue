<script setup>
import { services } from '../data/services.js'
</script>

<template>
  <section class="section">
    <div class="container nf">
      <p class="code">404</p>
      <h1>Aradığınız sayfa bulunamadı.</h1>
      <p class="muted">Sayfa taşınmış ya da kaldırılmış olabilir. Aşağıdaki bağlantılardan devam edebilirsiniz.</p>
      <ul>
        <li><RouterLink to="/">Ana sayfa</RouterLink></li>
        <li><RouterLink to="/hizmetler">Hizmetler</RouterLink></li>
        <li><RouterLink to="/projeler">Projeler</RouterLink></li>
        <li><RouterLink to="/iletisim">İletişim</RouterLink></li>
        <li v-for="s in services" :key="s.slug"><RouterLink :to="'/' + s.slug">{{ s.name }}</RouterLink></li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.nf { display: grid; gap: 16px; justify-items: start; }
.code { margin: 0; font-weight: 700; color: var(--acc); font-size: 18px; }
h1 { font-size: clamp(32px, 4.4vw, 48px); }
.muted { margin: 0; color: var(--muted); }
ul { margin: 8px 0 0; padding-left: 20px; display: grid; gap: 8px; }
a { color: var(--acc-dark); font-weight: 600; }
</style>

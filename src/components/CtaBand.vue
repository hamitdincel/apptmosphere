<script setup>
import { useContent } from '../content.js'
const c = useContent()
</script>

<template>
  <section class="cta-band">
    <div class="container inner">
      <div>
        <h2>{{ c.cta.title }}</h2>
        <p v-if="c.cta.text">{{ c.cta.text }}</p>
      </div>
      <RouterLink to="/iletisim" class="btn btn-light">{{ c.cta.button }}</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.cta-band { background: var(--acc); color: #fff; padding-block: clamp(48px, 7vw, 80px); }
.inner { display: flex; justify-content: space-between; align-items: center; gap: 24px 40px; flex-wrap: wrap; }
h2 { font-size: clamp(28px, 3.6vw, 40px); }
p { margin: 10px 0 0; font-size: 18px; color: rgba(255,255,255,.88); }
.btn-light { background: #fff; color: var(--ink); }
.btn-light:hover { background: #eef1f4; }
</style>

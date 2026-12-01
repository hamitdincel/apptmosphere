<script setup>
defineProps({
  faqs: { type: Array, required: true },
  title: { type: String, default: 'Sık sorulan sorular' },
  head: { type: Boolean, default: true },
  more: { type: Object, default: null }
})
</script>

<template>
  <section class="section">
    <div class="container">
      <div v-if="head" class="section-head">
        <h2>{{ title }}</h2>
      </div>
      <div class="list">
        <details v-for="(f, i) in faqs" :key="f.q" :open="i === 0">
          <summary><h3>{{ f.q }}</h3></summary>
          <p>{{ f.a }}</p>
        </details>
      </div>
      <p v-if="more" class="more-row"><RouterLink :to="more.to" class="more-link">{{ more.label }} <span aria-hidden="true">→</span></RouterLink></p>
    </div>
  </section>
</template>

<style scoped>
.list { border-top: 1px solid var(--line); max-width: 860px; }
details { border-bottom: 1px solid var(--line); }
summary { list-style: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 22px 0; }
summary::-webkit-details-marker { display: none; }
summary::after { content: '+'; flex: none; width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--line); display: grid; place-items: center; font-size: 20px; color: var(--acc); transition: transform .15s; }
details[open] summary::after { transform: rotate(45deg); }
summary h3 { font-size: clamp(18px, 2vw, 21px); letter-spacing: -0.01em; line-height: 1.3; }
summary:focus-visible { outline: 3px solid var(--acc); outline-offset: 2px; }
details p { margin: 0 0 24px; color: var(--muted); max-width: 70ch; }
</style>

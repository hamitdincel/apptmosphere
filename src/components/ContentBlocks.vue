<script setup>
// Başlık + paragraf + madde listesinden oluşan metin blokları
defineProps({ sections: { type: Array, required: true } }) // [{ h2, paragraphs?, list? }]
</script>

<template>
  <section class="section">
    <div class="container body">
      <article v-for="sec in sections" :key="sec.h2" class="block">
        <h2>{{ sec.h2 }}</h2>
        <p v-for="(p, i) in sec.paragraphs || []" :key="i">{{ p }}</p>
        <ul v-if="sec.list && sec.list.length" class="checks">
          <li v-for="item in sec.list" :key="item">{{ item }}</li>
        </ul>
      </article>
    </div>
  </section>
</template>

<style scoped>
.body { display: grid; gap: clamp(40px, 6vw, 64px); max-width: 860px; }
.block h2 { font-size: clamp(28px, 3.4vw, 38px); margin-bottom: 16px; }
.block p { margin: 0 0 14px; color: var(--muted); font-size: 18px; }
.checks { list-style: none; padding: 0; margin: 8px 0 0; display: grid; gap: 12px; }
.checks li { display: flex; gap: 12px; align-items: flex-start; font-weight: 500; }
.checks li::before { content: ''; margin-top: 4px; width: 20px; height: 20px; flex: none; border-radius: 50%; background: var(--acc) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M6 10.5l2.5 2.5L14 7.5' stroke='white' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") center / 100% no-repeat; }
</style>

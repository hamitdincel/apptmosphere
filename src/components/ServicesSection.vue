<script setup>
import { computed } from 'vue'
import { useContent } from '../content.js'
import { ICONS } from '../../shared/schema.js'

const c = useContent()
const slugs = computed(() => new Set(c.services.map(s => '/' + s.slug)))
defineProps({
  head: { type: Boolean, default: true },     // kendi sayfasında başlığı PageHero verir
  more: { type: Object, default: null }       // { to, label } — "tümünü gör" linki
})

</script>

<template>
  <section class="section">
    <div class="container">
      <div v-if="head" class="section-head">
        <h2>{{ c.home.servicesTitle }}</h2>
        <p v-if="c.home.servicesLead">{{ c.home.servicesLead }}</p>
      </div>
      <div class="grid">
        <article v-for="(s, i) in c.cards" :key="i" class="item">
          <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
            <path :d="(ICONS[s.icon] || ICONS.ekran).d" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <h3>{{ s.title }}</h3>
          <p>{{ s.text }}</p>
          <RouterLink v-if="s.link && slugs.has(s.link)" :to="s.link" class="more">{{ s.title }} hakkında daha fazla bilgi <span aria-hidden="true">→</span></RouterLink>
        </article>
      </div>
      <p v-if="more" class="more-row"><RouterLink :to="more.to" class="more-link">{{ more.label }} <span aria-hidden="true">→</span></RouterLink></p>
    </div>
  </section>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; background: var(--line); border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; }
.item { background: var(--paper); padding: 32px 28px; display: flex; flex-direction: column; gap: 12px; }
.item svg { color: var(--acc); }
.item h3 { font-size: 22px; }
.item p { margin: 0; color: var(--muted); font-size: 16px; }
.more { margin-top: auto; padding-top: 4px; color: var(--acc-dark); font-weight: 600; font-size: 15px; text-decoration: none; }
.more:hover { text-decoration: underline; }
@media (max-width: 900px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .grid { grid-template-columns: minmax(0, 1fr); } .item { padding: 24px 20px; } }
</style>

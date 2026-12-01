<script setup>
import { ref, computed } from 'vue'
import { projects as allProjects } from '../data/projects.js'

const props = defineProps({
  head: { type: Boolean, default: true },
  more: { type: Object, default: null },
  limit: { type: Number, default: 0 },          // 0 = hepsi
  filterable: { type: Boolean, default: true }
})

// Projeler derleme anında HTML'e basılır; böylece arama motorları da görür.
const projects = ref(props.limit ? allProjects.slice(0, props.limit) : allProjects)
const filter = ref('Tümü')

const filters = computed(() => ['Tümü', 'iOS', 'Android'])
const visible = computed(() =>
  filter.value === 'Tümü' ? projects.value : projects.value.filter(p => p.platforms.includes(filter.value))
)

</script>

<template>
  <section class="section work">
    <div class="container">
      <div v-if="head || filterable" class="head">
        <div v-if="head" class="section-head">
          <h2>Geliştirdiğimiz mobil uygulamalar</h2>
          <p>Seyahatten finansa, farklı sektörlerden iOS ve Android uygulamaları.</p>
        </div>
        <div v-if="filterable" class="filters" role="group" aria-label="Platform filtresi">
          <button v-for="f in filters" :key="f" :aria-pressed="filter === f" @click="filter = f">{{ f }}</button>
        </div>
      </div>

      <p v-if="!visible.length" class="state">Bu platformda proje yok.</p>

      <div v-else class="grid">
        <article v-for="p in visible" :key="p.id" class="project">
          <div class="cover" :style="{ background: p.color }" aria-hidden="true">
            <div class="mini">
              <span class="dot"></span>
              <strong>{{ p.name }}</strong>
              <i></i><i class="short"></i><i></i>
            </div>
          </div>
          <div class="meta">
            <div class="title">
              <h3>{{ p.name }}</h3>
              <span>{{ p.category }}</span>
            </div>
            <p>{{ p.summary }}</p>
            <ul>
              <li v-for="pl in p.platforms" :key="pl">{{ pl }}</li>
            </ul>
          </div>
        </article>
      </div>
      <p v-if="more" class="more-row"><RouterLink :to="more.to" class="more-link">{{ more.label }} <span aria-hidden="true">→</span></RouterLink></p>
    </div>
  </section>
</template>

<style scoped>
.work { background: var(--panel); }
.head { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap; margin-bottom: clamp(32px, 5vw, 56px); }
.head .section-head { margin-bottom: 0; }
.filters { display: flex; gap: 6px; padding: 4px; background: #fff; border: 1px solid var(--line); border-radius: 10px; }
.filters button { font: 600 15px 'Inter Tight', system-ui, sans-serif; border: 0; background: none; padding: 10px 16px; border-radius: 7px; cursor: pointer; color: var(--muted); min-height: 40px; }
.filters button[aria-pressed='true'] { background: var(--ink); color: #fff; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.project { background: #fff; border: 1px solid var(--line); border-radius: var(--radius); overflow: hidden; display: flex; flex-direction: column; }
.cover { aspect-ratio: 16 / 9; display: flex; align-items: flex-end; justify-content: center; padding-top: 32px; }
.mini { width: 44%; height: 86%; background: #fff; border-radius: 22px 22px 0 0; padding: 18px 16px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 -10px 30px rgba(0,0,0,.15); }
.mini .dot { width: 28px; height: 28px; border-radius: 8px; background: var(--ink); }
.mini strong { font-size: 18px; }
.mini i { display: block; height: 10px; border-radius: 5px; background: #eceef2; }
.mini i.short { width: 60%; }
.meta { padding: 22px 24px 26px; display: flex; flex-direction: column; gap: 10px; }
.title { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.title h3 { font-size: 24px; }
.title span { color: var(--muted); font-size: 15px; }
.meta p { margin: 0; color: var(--muted); }
.meta ul { display: flex; gap: 8px; list-style: none; margin: 4px 0 0; padding: 0; }
.meta li { font-size: 13px; font-weight: 600; padding: 4px 10px; border-radius: 6px; background: var(--panel); }
.state { padding: 40px 0; color: var(--muted); }
@media (max-width: 760px) { .grid { grid-template-columns: minmax(0, 1fr); } }
</style>

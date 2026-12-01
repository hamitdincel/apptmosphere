<script setup>
import { ref, computed } from 'vue'
import { useContent } from '../content.js'

const c = useContent()

const props = defineProps({
  head: { type: Boolean, default: true },
  more: { type: Object, default: null },
  limit: { type: Number, default: 0 },          // 0 = hepsi
  filterable: { type: Boolean, default: true }
})

const projects = computed(() => (props.limit ? c.projects.slice(0, props.limit) : c.projects))
const filter = ref('Tümü')

// Yalnızca projelerde gerçekten kullanılan platformlar filtrede çıkar
const filters = computed(() => ['Tümü', ...['iOS', 'Android', 'Web'].filter(pl => c.projects.some(p => p.platforms.includes(pl)))])
const visible = computed(() =>
  filter.value === 'Tümü' ? projects.value : projects.value.filter(p => p.platforms.includes(filter.value))
)

</script>

<template>
  <section class="section work">
    <div class="container">
      <div v-if="head || filterable" class="head">
        <div v-if="head" class="section-head">
          <h2>{{ c.home.workTitle }}</h2>
          <p v-if="c.home.workLead">{{ c.home.workLead }}</p>
        </div>
        <div v-if="filterable && filters.length > 2" class="filters" role="group" aria-label="Platform filtresi">
          <button v-for="f in filters" :key="f" :aria-pressed="filter === f" @click="filter = f">{{ f }}</button>
        </div>
      </div>

      <p v-if="!visible.length" class="state">Bu platformda proje yok.</p>

      <div v-else class="grid">
        <article v-for="p in visible" :key="p.name" class="project">
          <div class="cover" :class="{ photo: p.image }" :style="{ background: p.color }">
            <img v-if="p.image" :src="p.image" :alt="p.name" loading="lazy" width="800" height="450" />
            <div v-else class="mini" aria-hidden="true">
              <span class="dot"></span>
              <strong>{{ p.name }}</strong>
              <i></i><i class="short"></i><i></i>
            </div>
          </div>
          <div class="meta">
            <div class="title">
              <h3>{{ p.name }}</h3>
              <span v-if="p.category">{{ p.category }}</span>
            </div>
            <p>{{ p.summary }}</p>
            <ul v-if="p.platforms.length">
              <li v-for="pl in p.platforms" :key="pl">{{ pl }}</li>
            </ul>
            <a v-if="p.link" :href="p.link" class="visit" target="_blank" rel="noopener">Uygulamayı görüntüle <span aria-hidden="true">↗</span></a>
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
.cover.photo { padding: 0; }
.cover img { width: 100%; height: 100%; object-fit: cover; }
.visit { align-self: flex-start; margin-top: 6px; color: var(--acc-dark); font-weight: 600; font-size: 15px; text-decoration: none; }
.visit:hover { text-decoration: underline; }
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

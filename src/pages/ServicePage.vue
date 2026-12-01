<script setup>
import { computed } from 'vue'
import { useContent } from '../content.js'
import PageHero from '../components/PageHero.vue'
import ContentBlocks from '../components/ContentBlocks.vue'
import ProcessSection from '../components/ProcessSection.vue'
import FaqSection from '../components/FaqSection.vue'
import CtaBand from '../components/CtaBand.vue'

const props = defineProps({ slug: { type: String, required: true } })
const c = useContent()
const s = computed(() => c.services.find(x => x.slug === props.slug))
const others = computed(() => c.services.filter(x => x.slug !== props.slug))
const crumbs = computed(() => [
  { to: '/', label: 'Ana sayfa' },
  { to: '/hizmetler', label: c.pages.hizmetler.name },
  { label: s.value.name }
])
</script>

<template>
  <PageHero :crumbs="crumbs" :title="s.h1" :lead="s.lead">
    <div class="cta">
      <RouterLink to="/iletisim" class="btn btn-primary">{{ c.cta.button }}</RouterLink>
      <RouterLink to="/projeler" class="btn btn-ghost">{{ c.home.secondaryButton }}</RouterLink>
    </div>
    <dl v-if="s.highlights.length" class="facts">
      <div v-for="h in s.highlights" :key="h.value">
        <dt>{{ h.value }}</dt>
        <dd>{{ h.label }}</dd>
      </div>
    </dl>
  </PageHero>

  <ContentBlocks v-if="s.sections.length" :sections="s.sections" />
  <ProcessSection v-if="c.steps.length" :more="{ to: '/surec', label: 'Sürecin ayrıntıları' }" />
  <FaqSection v-if="s.faqs.length" :faqs="s.faqs" :title="`${s.name} hakkında sık sorulan sorular`" />

  <section v-if="others.length" class="section others">
    <div class="container">
      <div class="section-head">
        <h2>Diğer hizmetlerimiz</h2>
      </div>
      <div class="grid">
        <RouterLink v-for="o in others" :key="o.slug" :to="'/' + o.slug" class="card">
          <strong>{{ o.name }}</strong>
          <span>{{ o.lead }}</span>
        </RouterLink>
      </div>
      <p class="more-row"><RouterLink to="/hizmetler" class="more-link">Tüm hizmetler <span aria-hidden="true">→</span></RouterLink></p>
    </div>
  </section>

  <CtaBand />
</template>

<style scoped>
.cta { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 32px; }
.facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin: 48px 0 0; padding-top: 28px; border-top: 1px solid #23272f; max-width: 820px; }
.facts dt { font-weight: 600; font-size: 17px; }
.facts dd { margin: 4px 0 0; color: #8a91a0; font-size: 14px; }
.others { background: var(--panel); }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.card { display: grid; gap: 8px; padding: 28px; background: #fff; border: 1px solid var(--line); border-radius: var(--radius); text-decoration: none; transition: border-color .15s; }
.card:hover { border-color: var(--acc); }
.card strong { font-size: 22px; }
.card span { color: var(--muted); font-size: 16px; }
@media (max-width: 700px) {
  .facts { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .grid { grid-template-columns: minmax(0, 1fr); }
}
</style>

<script setup>
import { computed } from 'vue'
import { useContent } from '../content.js'
import PageHero from '../components/PageHero.vue'
import ProcessSection from '../components/ProcessSection.vue'
import ContentBlocks from '../components/ContentBlocks.vue'
import CtaBand from '../components/CtaBand.vue'

const c = useContent()
const p = computed(() => c.pages.surec)
</script>

<template>
  <PageHero :crumbs="[{ to: '/', label: 'Ana sayfa' }, { label: p.name }]" :title="p.h1" :lead="p.lead" />
  <ProcessSection :head="false" />
  <ContentBlocks v-if="p.sections.length" :sections="p.sections" />
  <CtaBand />
</template>

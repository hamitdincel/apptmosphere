<script setup>
import { computed } from 'vue'
import { useContent } from '../content.js'
import PageHero from '../components/PageHero.vue'
import ServicesSection from '../components/ServicesSection.vue'
import ContentBlocks from '../components/ContentBlocks.vue'
import CtaBand from '../components/CtaBand.vue'

const c = useContent()
const p = computed(() => c.pages.hizmetler)
</script>

<template>
  <PageHero :crumbs="[{ to: '/', label: 'Ana sayfa' }, { label: p.name }]" :title="p.h1" :lead="p.lead" />
  <ServicesSection :head="false" />
  <ContentBlocks v-if="p.sections.length" :sections="p.sections" />
  <CtaBand />
</template>

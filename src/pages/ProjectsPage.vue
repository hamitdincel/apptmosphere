<script setup>
import { computed } from 'vue'
import { useContent } from '../content.js'
import PageHero from '../components/PageHero.vue'
import WorkSection from '../components/WorkSection.vue'
import CtaBand from '../components/CtaBand.vue'

const c = useContent()
const p = computed(() => c.pages.projeler)
</script>

<template>
  <PageHero :crumbs="[{ to: '/', label: 'Ana sayfa' }, { label: p.name }]" :title="p.h1" :lead="p.lead" />
  <WorkSection :head="false" />
  <CtaBand />
</template>

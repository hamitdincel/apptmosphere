<script setup>
import { pages } from '../data/pages.js'
import PageHero from '../components/PageHero.vue'
import WorkSection from '../components/WorkSection.vue'
import CtaBand from '../components/CtaBand.vue'
const p = pages.projeler
</script>

<template>
  <PageHero :crumbs="[{ to: '/', label: 'Ana sayfa' }, { label: p.name }]" :title="p.h1" :lead="p.lead" />
  <WorkSection :head="false" />
  <CtaBand />
</template>

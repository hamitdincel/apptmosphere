<script setup>
import { pages } from '../data/pages.js'
import PageHero from '../components/PageHero.vue'
import ProcessSection from '../components/ProcessSection.vue'
import ContentBlocks from '../components/ContentBlocks.vue'
import CtaBand from '../components/CtaBand.vue'
const p = pages.surec
</script>

<template>
  <PageHero :crumbs="[{ to: '/', label: 'Ana sayfa' }, { label: p.name }]" :title="p.h1" :lead="p.lead" />
  <ProcessSection :head="false" />
  <ContentBlocks :sections="p.sections" />
  <CtaBand />
</template>

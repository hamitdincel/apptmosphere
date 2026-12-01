<script setup>
import { pages } from '../data/pages.js'
import PageHero from '../components/PageHero.vue'
import ServicesSection from '../components/ServicesSection.vue'
import ContentBlocks from '../components/ContentBlocks.vue'
import CtaBand from '../components/CtaBand.vue'
const p = pages.hizmetler
</script>

<template>
  <PageHero :crumbs="[{ to: '/', label: 'Ana sayfa' }, { label: p.name }]" :title="p.h1" :lead="p.lead" />
  <ServicesSection :head="false" />
  <ContentBlocks :sections="p.sections" />
  <CtaBand />
</template>

<script setup>
import { pages } from '../data/pages.js'
import { homeFaqs } from '../data/faqs.js'
import PageHero from '../components/PageHero.vue'
import FaqSection from '../components/FaqSection.vue'
import CtaBand from '../components/CtaBand.vue'
const p = pages.sss
</script>

<template>
  <PageHero :crumbs="[{ to: '/', label: 'Ana sayfa' }, { label: p.name }]" :title="p.h1" :lead="p.lead" />
  <FaqSection :faqs="homeFaqs" :head="false" />
  <CtaBand />
</template>

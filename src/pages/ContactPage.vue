<script setup>
import { pages } from '../data/pages.js'
import PageHero from '../components/PageHero.vue'
import ContactSection from '../components/ContactSection.vue'
const p = pages.iletisim
</script>

<template>
  <PageHero :crumbs="[{ to: '/', label: 'Ana sayfa' }, { label: p.name }]" :title="p.h1" :lead="p.lead" />
  <ContactSection :head="false" />
</template>

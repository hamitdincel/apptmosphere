<script setup>
import { computed } from 'vue'
import { useContent } from '../content.js'
import PageHero from '../components/PageHero.vue'
import ContactSection from '../components/ContactSection.vue'


const c = useContent()
const p = computed(() => c.pages.iletisim)
</script>

<template>
  <PageHero :crumbs="[{ to: '/', label: 'Ana sayfa' }, { label: p.name }]" :title="p.h1" :lead="p.lead" />
  <ContactSection :head="false" />
</template>

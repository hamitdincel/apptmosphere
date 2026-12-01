<script setup>
import { computed } from 'vue'
import { useContent } from '../content.js'
import PageHero from '../components/PageHero.vue'
import FaqSection from '../components/FaqSection.vue'
import CtaBand from '../components/CtaBand.vue'

const c = useContent()
const p = computed(() => c.pages.sss)
</script>

<template>
  <PageHero :crumbs="[{ to: '/', label: 'Ana sayfa' }, { label: p.name }]" :title="p.h1" :lead="p.lead" />
  <FaqSection :faqs="c.faqs" :head="false" />
  <CtaBand />
</template>

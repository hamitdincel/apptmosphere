<script setup>
import HeroSection from '../components/HeroSection.vue'
import ServicesSection from '../components/ServicesSection.vue'
import WorkSection from '../components/WorkSection.vue'
import ProcessSection from '../components/ProcessSection.vue'
import FaqSection from '../components/FaqSection.vue'
import CtaBand from '../components/CtaBand.vue'
import { useContent } from '../content.js'

const c = useContent()
</script>

<template>
  <HeroSection />
  <ServicesSection v-if="c.cards.length" :more="{ to: '/hizmetler', label: 'Tüm hizmetlerimiz' }" />
  <WorkSection v-if="c.home.workCount && c.projects.length" :limit="c.home.workCount" :filterable="false" :more="{ to: '/projeler', label: 'Tüm projeler' }" />
  <ProcessSection v-if="c.steps.length" :more="{ to: '/surec', label: 'Sürecin ayrıntıları' }" />
  <FaqSection v-if="c.home.faqCount && c.faqs.length" :faqs="c.faqs.slice(0, c.home.faqCount)" :title="c.home.faqTitle" :more="{ to: '/sss', label: 'Tüm sorular' }" />
  <CtaBand />
</template>

<script setup>
import HeroSection from '../components/HeroSection.vue'
import ServicesSection from '../components/ServicesSection.vue'
import WorkSection from '../components/WorkSection.vue'
import ProcessSection from '../components/ProcessSection.vue'
import FaqSection from '../components/FaqSection.vue'
import CtaBand from '../components/CtaBand.vue'
import { homeFaqs } from '../data/faqs.js'
</script>

<template>
  <HeroSection />
  <ServicesSection :more="{ to: '/hizmetler', label: 'Tüm hizmetlerimiz' }" />
  <WorkSection :limit="2" :filterable="false" :more="{ to: '/projeler', label: 'Tüm projeler' }" />
  <ProcessSection :more="{ to: '/surec', label: 'Sürecin ayrıntıları' }" />
  <FaqSection :faqs="homeFaqs.slice(0, 3)" title="Mobil uygulama geliştirme hakkında sık sorulan sorular" :more="{ to: '/sss', label: 'Tüm sorular' }" />
  <CtaBand />
</template>

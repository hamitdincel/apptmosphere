<script setup>
defineProps({
  size: { type: [Number, String], default: 32 },
  fg: { type: String, default: '#ffffff' },
  accent: { type: String, default: '#00a86b' },
  bg: { type: String, default: '' }
})
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 100 100" role="img" aria-label="Apptmosphere">
    <rect v-if="bg" width="100" height="100" rx="22" :fill="bg" />
    <g transform="rotate(-14 50 60)">
      <path d="M18 60 A32 10 0 0 1 82 60" :stroke="accent" stroke-width="5" fill="none" />
    </g>
    <path d="M25 80 L50 20 L75 80" :stroke="fg" stroke-width="12" stroke-linejoin="miter" fill="none" />
    <g transform="rotate(-14 50 60)">
      <path d="M18 60 A32 10 0 0 0 82 60" :stroke="accent" stroke-width="5" fill="none" />
    </g>
  </svg>
</template>

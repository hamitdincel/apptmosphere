<script setup>
// Alt sayfaların koyu başlık alanı: breadcrumb + H1 + açıklama
defineProps({
  crumbs: { type: Array, default: () => [] }, // [{ to, label }] — son öğe mevcut sayfa
  title: { type: String, required: true },
  lead: { type: String, default: '' }
})
</script>

<template>
  <section class="page-hero dark">
    <div class="container">
      <nav v-if="crumbs.length" class="crumbs" aria-label="Sayfa konumu">
        <ol>
          <li v-for="(c, i) in crumbs" :key="c.label" :aria-current="i === crumbs.length - 1 ? 'page' : undefined">
            <RouterLink v-if="i < crumbs.length - 1" :to="c.to">{{ c.label }}</RouterLink>
            <template v-else>{{ c.label }}</template>
          </li>
        </ol>
      </nav>
      <h1>{{ title }}</h1>
      <p v-if="lead" class="lead">{{ lead }}</p>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.page-hero { padding-block: clamp(40px, 6vw, 72px) clamp(56px, 8vw, 96px); }
.crumbs ol { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 28px; padding: 0; font-size: 14px; color: #8a91a0; }
.crumbs li + li::before { content: '/'; margin-right: 8px; }
.crumbs a { color: #c9ced8; text-decoration: none; }
.crumbs a:hover { color: #fff; }
h1 { font-size: clamp(38px, 5.6vw, 64px); max-width: 18ch; }
.lead { font-size: clamp(18px, 1.6vw, 20px); color: #aab0bb; max-width: 58ch; margin: 24px 0 0; }
</style>

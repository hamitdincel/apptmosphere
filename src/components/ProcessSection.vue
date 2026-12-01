<script setup>
defineProps({
  head: { type: Boolean, default: true },     // kendi sayfasında başlığı PageHero verir
  more: { type: Object, default: null }       // { to, label } — "tümünü gör" linki
})

const steps = [
  { n: '1', title: 'Keşif', time: '1 hafta', text: 'Hedef kullanıcıyı, iş modelini ve ilk sürümün kapsamını birlikte netleştiriyoruz.' },
  { n: '2', title: 'Tasarım', time: '2–3 hafta', text: 'Akışlar, arayüz ve tıklanabilir prototip. Kodlamaya başlamadan önce onayınızı alıyoruz.' },
  { n: '3', title: 'Geliştirme', time: '6–12 hafta', text: 'İki haftalık sprintler. Her sprint sonunda telefonunuza test sürümü gönderiyoruz.' },
  { n: '4', title: 'Yayın ve destek', time: 'Sürekli', text: 'Mağaza gönderimi, ilk kullanıcı geri bildirimleri ve düzenli güncellemeler.' }
]
</script>

<template>
  <section class="section dark">
    <div class="container">
      <div v-if="head" class="section-head">
        <h2>Mobil uygulama geliştirme sürecimiz</h2>
        <p>Dört adım, net süreler. Ortalama bir uygulama 10–16 haftada mağazada.</p>
      </div>
      <ol class="steps">
        <li v-for="s in steps" :key="s.n">
          <span class="n">{{ s.n }}</span>
          <h3>{{ s.title }}</h3>
          <span class="time">{{ s.time }}</span>
          <p>{{ s.text }}</p>
        </li>
      </ol>
      <p v-if="more" class="more-row"><RouterLink :to="more.to" class="more-link">{{ more.label }} <span aria-hidden="true">→</span></RouterLink></p>
    </div>
  </section>
</template>

<style scoped>
.steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; position: relative; }
.steps::before { content: ''; position: absolute; top: 22px; left: 22px; right: 22px; height: 2px; background: #2c313a; }
.steps li { position: relative; display: flex; flex-direction: column; gap: 8px; }
.n { width: 46px; height: 46px; border-radius: 50%; background: var(--ink); border: 2px solid var(--acc); color: var(--acc); display: grid; place-items: center; font-weight: 700; font-size: 18px; margin-bottom: 12px; position: relative; }
.steps h3 { font-size: 22px; }
.time { color: var(--acc); font-weight: 600; font-size: 14px; white-space: nowrap; }
.steps p { margin: 0; color: #aab0bb; font-size: 16px; }
@media (max-width: 900px) {
  .steps { grid-template-columns: minmax(0, 1fr); gap: 32px; }
  .steps::before { top: 22px; bottom: 22px; left: 22px; right: auto; width: 2px; height: auto; }
  .steps li { padding-left: 68px; }
  .n { position: absolute; left: 0; top: 0; margin: 0; }
}
</style>

<script setup>
import LogoMark from './LogoMark.vue'

const facts = [
  { value: 'iOS + Android', label: 'Tek ekip, iki platform' },
  { value: 'Swift · Kotlin', label: 'Native performans' },
  { value: 'Tasarımdan yayına', label: 'Uçtan uca süreç' }
]
</script>

<template>
  <section class="hero dark">
    <div class="container grid">
      <div class="copy">
        <h1><span class="eyebrow">Mobil uygulama geliştirme · iOS ve Android</span> Fikrinizi App Store'a ve Google Play'e taşıyoruz.</h1>
        <p class="lead">Apptmosphere, İstanbul merkezli bir mobil uygulama geliştirme stüdyosudur. iOS ve Android için hızlı, sade ve uzun ömürlü native uygulamalar tasarlıyor, geliştiriyor ve mağazada yayına alıyoruz.</p>
        <div class="cta">
          <RouterLink to="/iletisim" class="btn btn-primary">Projenizi anlatın</RouterLink>
          <RouterLink to="/projeler" class="btn btn-ghost">Projelere göz atın</RouterLink>
        </div>
        <dl class="facts">
          <div v-for="f in facts" :key="f.value">
            <dt>{{ f.value }}</dt>
            <dd>{{ f.label }}</dd>
          </div>
        </dl>
      </div>

      <div class="visual" aria-hidden="true">
        <div class="orbit"></div>
        <div class="phone">
          <div class="notch"></div>
          <div class="screen">
            <div class="app-top">
              <LogoMark :size="28" bg="#0f1115" />
              <span>Günaydın</span>
            </div>
            <div class="card big">
              <small>Bu hafta</small>
              <strong>12.480 adım</strong>
              <div class="bars">
                <i v-for="(h, i) in [40, 62, 48, 80, 70, 92, 58]" :key="i" :style="{ height: h + '%' }" :class="{ on: i === 5 }"></i>
              </div>
            </div>
            <div class="row">
              <div class="card"><small>Su</small><strong>1,8 L</strong></div>
              <div class="card"><small>Uyku</small><strong>7 sa 20 dk</strong></div>
            </div>
            <div class="card list">
              <span><b></b>Sabah yürüyüşü</span>
              <span><b class="done"></b>Esneme · 10 dk</span>
              <span><b></b>Akşam okuma</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero { padding-block: clamp(56px, 8vw, 110px) clamp(64px, 9vw, 120px); overflow: hidden; }
.grid { display: grid; grid-template-columns: 1.1fr .9fr; gap: clamp(32px, 6vw, 80px); align-items: center; }
h1 { font-size: clamp(40px, 6vw, 72px); max-width: 13ch; }
.eyebrow { display: block; margin-bottom: 20px; font-size: 15px; font-weight: 600; letter-spacing: .02em; line-height: 1.4; color: var(--acc); max-width: none; }
.lead { font-size: clamp(18px, 1.6vw, 20px); color: #aab0bb; max-width: 46ch; margin: 24px 0 32px; }
.cta { display: flex; gap: 12px; flex-wrap: wrap; }
.facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin: 48px 0 0; padding-top: 28px; border-top: 1px solid #23272f; }
.facts dt { font-weight: 600; font-size: 17px; }
.facts dd { margin: 4px 0 0; color: #8a91a0; font-size: 14px; }

.visual { position: relative; display: flex; justify-content: center; padding-block: 20px; }
.orbit { position: absolute; inset: 50% auto auto 50%; width: 560px; height: 180px; border: 3px solid var(--acc); border-radius: 50%; transform: translate(-50%, -50%) rotate(-14deg); opacity: .9; }
.phone { position: relative; width: 290px; aspect-ratio: 9 / 19; background: #1a1d23; border-radius: 46px; padding: 12px; box-shadow: 0 30px 80px rgba(0,0,0,.5), inset 0 0 0 1.5px #2c313a; }
.notch { position: absolute; top: 22px; left: 50%; transform: translateX(-50%); width: 92px; height: 26px; background: #000; border-radius: 20px; z-index: 2; }
.screen { height: 100%; border-radius: 36px; background: #f5f6f8; color: var(--ink); padding: 58px 14px 14px; display: flex; flex-direction: column; gap: 10px; overflow: hidden; }
.app-top { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 18px; margin-bottom: 4px; }
.card { background: #fff; border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; gap: 2px; }
.card small { color: var(--muted); font-size: 12px; }
.card strong { font-size: 16px; }
.card.big strong { font-size: 22px; }
.bars { display: flex; align-items: flex-end; gap: 6px; height: 70px; margin-top: 10px; }
.bars i { flex: 1; background: #dfe3e8; border-radius: 4px; }
.bars i.on { background: var(--acc); }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.list { gap: 10px; font-size: 14px; }
.list span { display: flex; align-items: center; gap: 8px; }
.list b { width: 16px; height: 16px; border-radius: 50%; border: 2px solid #c5cad3; flex: none; }
.list b.done { background: var(--acc); border-color: var(--acc); }

@media (max-width: 900px) {
  .grid { grid-template-columns: minmax(0, 1fr); }
  .orbit { width: 440px; height: 140px; }
}
@media (max-width: 560px) {
  .facts { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .phone { width: 250px; }
  .orbit { width: 340px; height: 110px; }
}
</style>

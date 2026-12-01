<template>
  <section class="cta-band">
    <div class="container inner">
      <div>
        <h2>Aklınızdaki uygulamayı konuşalım.</h2>
        <p>Bir iş günü içinde dönüş yapıyoruz. İlk görüşme ve kapsam önerisi ücretsiz.</p>
      </div>
      <RouterLink to="/iletisim" class="btn btn-light">Ücretsiz teklif alın</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.cta-band { background: var(--acc); color: #fff; padding-block: clamp(48px, 7vw, 80px); }
.inner { display: flex; justify-content: space-between; align-items: center; gap: 24px 40px; flex-wrap: wrap; }
h2 { font-size: clamp(28px, 3.6vw, 40px); }
p { margin: 10px 0 0; font-size: 18px; color: rgba(255,255,255,.88); }
.btn-light { background: #fff; color: var(--ink); }
.btn-light:hover { background: #eef1f4; }
</style>
